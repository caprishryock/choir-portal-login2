import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getRsvpCountsByTitle, getRsvpAttendeesByTitle } from "@/lib/rsvp-admin.functions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, MapPin, Users2, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { events as seed, type ChoirEvent, type EventType, eventTypeMeta } from "@/lib/dummy-data";
import { useLocalState } from "@/lib/admin-store";

export const Route = createFileRoute("/admin/events")({
  head: () => ({
    meta: [
      { title: "Manage Events — Choir Portal Admin" },
      { name: "description", content: "Plan and manage rehearsals, services, concerts, and competitions." },
    ],
  }),
  component: ManageEvents,
});

const eventTypes: EventType[] = ["practice", "service", "concert", "competition", "workshop", "ministry", "birthday"];

type Draft = Omit<ChoirEvent, "id"> & { id?: string };

const empty: Draft = {
  title: "",
  type: "practice",
  start: new Date().toISOString(),
  durationMin: 90,
  location: "",
  section: "All voices",
  organizer: "Administrator",
  description: "",
  attendance: "Required",
};

function ManageEvents() {
  const [items, setItems] = useLocalState<ChoirEvent[]>("choir-admin-events", seed);
  const [selectedTypes, setSelectedTypes] = useState<Set<EventType>>(new Set(eventTypes));
  const toggleType = (t: EventType) =>
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  const allSelected = selectedTypes.size === eventTypes.length;
  const noneSelected = selectedTypes.size === 0;
  const selectAllChecked: boolean | "indeterminate" = allSelected
    ? true
    : noneSelected
      ? false
      : "indeterminate";
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Draft>(empty);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(empty);
    setOpen(true);
  };
  const openEdit = (e: ChoirEvent) => {
    setEditing({ ...e });
    setOpen(true);
  };

  const save = () => {
    if (!editing.title.trim() || !editing.location.trim()) {
      toast.error("Please add a title and location.");
      return;
    }
    if (editing.id) {
      setItems((prev) => prev.map((x) => (x.id === editing.id ? ({ ...(editing as ChoirEvent), id: editing.id! }) : x)));
      toast.success("Event updated.");
    } else {
      const next: ChoirEvent = { ...(editing as Omit<ChoirEvent, "id">), id: `e-${Date.now()}` };
      setItems((prev) => [next, ...prev]);
      toast.success("Event created.");
    }
    setOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setItems((prev) => prev.filter((x) => x.id !== deleteId));
    setDeleteId(null);
    toast.success("Event deleted.");
  };

  const sorted = [...items].sort((a, b) => +new Date(a.start) - +new Date(b.start));
  const filteredSorted = sorted.filter((e) => selectedTypes.has(e.type));

  const [tab, setTab] = useState<string>("list");
  const [newCounts, setNewCounts] = useState<Record<string, number>>({});
  const [totalCounts, setTotalCounts] = useState<Record<string, number>>({});
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const itemsRef = useRef(items);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const fetchCounts = useServerFn(getRsvpCountsByTitle);
  const fetchAttendees = useServerFn(getRsvpAttendeesByTitle);
  const { data: initialCounts } = useQuery({
    queryKey: ["rsvp-counts"],
    queryFn: () => fetchCounts(),
  });
  useEffect(() => {
    if (initialCounts) setTotalCounts((prev) => ({ ...initialCounts, ...prev }));
  }, [initialCounts]);

  const [attendeesOpen, setAttendeesOpen] = useState(false);
  const [attendeesTitle, setAttendeesTitle] = useState<string>("");
  type Attendee = { first_name: string; last_name: string; campus: string; notes: string | null; created_at: string };
  const [attendees, setAttendees] = useState<Attendee[] | null>(null);
  const openAttendees = async (title: string, eventId: string) => {
    setAttendeesTitle(title);
    setAttendees(null);
    setAttendeesOpen(true);
    setNewCounts((prev) => {
      const next = { ...prev };
      delete next[eventId];
      return next;
    });
    try {
      const rows = await fetchAttendees({ data: { title } });
      setAttendees(rows as Attendee[]);
    } catch {
      toast.error("Could not load attendees.");
      setAttendees([]);
    }
  };


  const focusEvent = (id: string) => {
    setTab("list");
    setNewCounts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setHighlightedId(id);
    setTimeout(() => {
      document.getElementById(`evt-row-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
    setTimeout(() => setHighlightedId((cur) => (cur === id ? null : cur)), 2400);
  };

  useEffect(() => {
    const channel = supabase
      .channel("admin-rsvps")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "rsvps" },
        (payload) => {
          const r = payload.new as {
            first_name: string;
            last_name: string;
            event_title: string;
          };
          const name = `${r.first_name} ${r.last_name}`.trim();
          const titleKey = (r.event_title || "").trim().toLowerCase();
          setTotalCounts((prev) => ({ ...prev, [titleKey]: (prev[titleKey] ?? 0) + 1 }));
          const match = itemsRef.current.find(
            (e) => e.title.trim().toLowerCase() === titleKey,
          );
          if (match) {
            setNewCounts((prev) => ({ ...prev, [match.id]: (prev[match.id] ?? 0) + 1 }));
            toast(`New RSVP!`, {
              description: `${name} has registered for ${r.event_title}`,
              action: { label: "View", onClick: () => focusEvent(match.id) },
            });
          } else {
            toast(`New RSVP!`, {
              description: `${name} has registered for ${r.event_title}`,
            });
          }
        },

      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);


  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Manage events</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} events on the calendar. Rehearsals, services, concerts, and more.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5" style={{ background: "var(--gradient-primary)" }}>
          <Plus className="h-4 w-4" /> New event
        </Button>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="list">List view</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-4">
          <div
            className="overflow-hidden rounded-2xl border border-border/60 bg-card"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60 bg-muted/30 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3">Event</th>
                  <th className="px-5 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="group inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground focus:outline-none">
                        Type
                        <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]:rotate-180" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-44">
                        <DropdownMenuCheckboxItem
                          checked={selectAllChecked}
                          onCheckedChange={(checked) =>
                            setSelectedTypes(checked ? new Set(eventTypes) : new Set())
                          }
                          onSelect={(e) => e.preventDefault()}
                        >
                          Select all
                        </DropdownMenuCheckboxItem>
                        <DropdownMenuSeparator />
                        {eventTypes.map((t) => (
                          <DropdownMenuCheckboxItem
                            key={t}
                            checked={selectedTypes.has(t)}
                            onCheckedChange={() => toggleType(t)}
                            onSelect={(e) => e.preventDefault()}
                          >
                            {eventTypeMeta[t].label}
                          </DropdownMenuCheckboxItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </th>
                  <th className="px-5 py-3">When</th>
                  <th className="px-5 py-3">RSVPs</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredSorted.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-xs text-muted-foreground">
                      No events match the selected types.
                    </td>
                  </tr>
                )}
                {filteredSorted.map((e) => {
                  const meta = eventTypeMeta[e.type];
                  const dt = new Date(e.start);
                  return (
                    <tr
                      key={e.id}
                      id={`evt-row-${e.id}`}
                      className={`hover:bg-muted/40 transition-colors ${
                        highlightedId === e.id ? "bg-primary/10 ring-2 ring-primary ring-inset" : ""
                      }`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground">{e.title}</p>
                          {newCounts[e.id] ? (
                            <button
                              type="button"
                              onClick={() =>
                                setNewCounts((prev) => {
                                  const next = { ...prev };
                                  delete next[e.id];
                                  return next;
                                })
                              }
                              className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground"
                              title="Clear new RSVP count"
                            >
                              New · {newCounts[e.id]}
                            </button>
                          ) : null}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          <Users2 className="mr-1 inline h-3 w-3" />
                          {e.section} · {e.organizer}
                        </p>

                      </td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${meta.chip}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs text-foreground">
                        {dt.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })}
                        <span className="block text-muted-foreground">
                          {dt.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}
                          {e.durationMin > 0 ? ` · ${e.durationMin} min` : ""}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        {(() => {
                          const count = totalCounts[e.title.trim().toLowerCase()] ?? 0;
                          const hasNew = !!newCounts[e.id];
                          if (count === 0) {
                            return <span className="text-xs text-muted-foreground">0</span>;
                          }
                          return (
                            <button
                              type="button"
                              onClick={() => openAttendees(e.title, e.id)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-foreground hover:bg-primary/15 hover:text-primary transition-colors cursor-pointer"
                              title="View attendees"
                            >
                              {count}
                              {hasNew ? (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-primary"
                                  aria-label="Unread RSVPs"
                                />
                              ) : null}
                            </button>
                          );
                        })()}
                      </td>
                      <td className="px-5 py-3 text-xs text-muted-foreground">
                        <MapPin className="mr-1 inline h-3 w-3" />
                        {e.location}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button size="sm" variant="outline" onClick={() => openEdit(e)} className="gap-1">
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDeleteId(e.id)}
                            className="gap-1 text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="mt-4">
          <div
            className="rounded-2xl border border-border/60 bg-card p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <ol className="relative ml-3 border-l border-border/60">
              {sorted.map((e) => {
                const meta = eventTypeMeta[e.type];
                const dt = new Date(e.start);
                return (
                  <li key={e.id} className="mb-5 ml-5">
                    <span className={`absolute -left-1.5 h-3 w-3 rounded-full ring-4 ring-card ${meta.dot}`} />
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {dt.toLocaleDateString("en-PH", { weekday: "long", month: "short", day: "numeric" })} ·{" "}
                      {dt.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}
                    </p>
                    <h3 className="mt-1 text-sm font-bold text-foreground">{e.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {e.location} · {e.section}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </TabsContent>
      </Tabs>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{editing.id ? "Edit event" : "New event"}</SheetTitle>
            <SheetDescription>Set the details for this calendar entry.</SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4 px-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Full Ensemble Rehearsal"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={editing.type}
                  onValueChange={(v) => setEditing({ ...editing, type: v as EventType })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((t) => (
                      <SelectItem key={t} value={t}>{eventTypeMeta[t].label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Attendance</Label>
                <Select
                  value={editing.attendance}
                  onValueChange={(v) => setEditing({ ...editing, attendance: v as ChoirEvent["attendance"] })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Required">Required</SelectItem>
                    <SelectItem value="Optional">Optional</SelectItem>
                    <SelectItem value="Public">Public</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Start</Label>
                <Input
                  type="datetime-local"
                  value={editing.start.slice(0, 16)}
                  onChange={(e) => setEditing({ ...editing, start: new Date(e.target.value).toISOString() })}
                />
              </div>
              <div className="space-y-2">
                <Label>Duration (min)</Label>
                <Input
                  type="number"
                  min={0}
                  value={editing.durationMin}
                  onChange={(e) => setEditing({ ...editing, durationMin: Number(e.target.value) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                value={editing.location}
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                placeholder="San Agustin Choir Loft"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Section</Label>
                <Input
                  value={editing.section}
                  onChange={(e) => setEditing({ ...editing, section: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Organizer</Label>
                <Input
                  value={editing.organizer}
                  onChange={(e) => setEditing({ ...editing, organizer: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                rows={4}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>
          </div>

          <SheetFooter className="mt-6 flex-row gap-2 px-4">
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={save} style={{ background: "var(--gradient-primary)" }}>
              {editing.id ? "Save" : "Create"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this event?</AlertDialogTitle>
            <AlertDialogDescription>This will remove it from the calendar.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={attendeesOpen} onOpenChange={setAttendeesOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Attendees</DialogTitle>
            <DialogDescription>
              People who RSVP'd "Yes" to {attendeesTitle}.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto">
            {attendees === null ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Loading…</p>
            ) : attendees.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No attendees yet.</p>
            ) : (
              <ul className="divide-y divide-border/60">
                {attendees.map((a, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {a.first_name} {a.last_name}
                      </p>
                      {a.notes ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">{a.notes}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {a.campus}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
