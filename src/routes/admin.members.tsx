import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Search, Mail, Calendar, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { type Member } from "@/lib/dummy-data";
import { useMembers, setMembers } from "@/lib/members-store";

export const Route = createFileRoute("/admin/members")({
  head: () => ({
    meta: [
      { title: "Members — Choir Portal Admin" },
      { name: "description", content: "Manage choir member profiles and roles." },
    ],
  }),
  component: MembersPage,
});

type Draft = Omit<Member, "id"> & { id?: string };
const empty: Draft = {
  name: "",
  voice: "Soprano",
  initials: "",
  joined: String(new Date().getFullYear()),
  role: "Member",
  birthday: "Jan 01",
  attendanceRate: 80,
  joinDate: new Date().toISOString(),
  email: "",
};

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function MembersPage() {
  const items = useMembers();
  const setItems = (updater: (prev: Member[]) => Member[]) => setMembers(updater(items));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Draft>(empty);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [voice, setVoice] = useState("all");

  const filtered = useMemo(
    () =>
      items.filter((m) => {
        if (voice !== "all" && m.voice !== voice) return false;
        if (query && !m.name.toLowerCase().includes(query.toLowerCase())) return false;
        return true;
      }),
    [items, voice, query],
  );

  const detail = items.find((m) => m.id === detailId) ?? null;

  const openCreate = () => {
    setEditing(empty);
    setOpen(true);
  };
  const openEdit = (m: Member) => {
    setEditing({ ...m });
    setDetailId(null);
    setOpen(true);
  };

  const save = () => {
    if (!editing.name.trim()) {
      toast.error("Member name is required.");
      return;
    }
    const initials = editing.initials || initialsOf(editing.name);
    if (editing.id) {
      setItems((prev) => prev.map((x) => (x.id === editing.id ? ({ ...(editing as Member), initials, id: editing.id! }) : x)));
      toast.success("Member updated.");
    } else {
      setItems((prev) => [{ ...(editing as Omit<Member, "id">), initials, id: `m-${Date.now()}` } as Member, ...prev]);
      toast.success("Member added.");
    }
    setOpen(false);
  };

  const remove = (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
    setDetailId(null);
    toast.success("Member removed.");
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Members</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} members across all voice sections. (Demo data only.)
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5" style={{ background: "var(--gradient-primary)" }}>
          <Plus className="h-4 w-4" /> Add member
        </Button>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search members…"
            className="h-10 rounded-lg pl-9"
          />
        </div>
        <Select value={voice} onValueChange={setVoice}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All voices</SelectItem>
            <SelectItem value="Soprano">Soprano</SelectItem>
            <SelectItem value="Alto">Alto</SelectItem>
            <SelectItem value="Tenor">Tenor</SelectItem>
            <SelectItem value="Bass">Bass</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setDetailId(m.id)}
            className="group flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-bold text-primary-foreground"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  {m.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground group-hover:text-primary">
                    {m.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {m.voice} · joined {m.joined}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {m.role}
              </span>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Attendance</span>
                <span className="font-semibold text-foreground">{m.attendanceRate}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${m.attendanceRate}%`,
                    background: "var(--gradient-primary)",
                  }}
                />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Detail */}
      <Dialog open={!!detail} onOpenChange={(v) => !v && setDetailId(null)}>
        <DialogContent className="sm:max-w-md">
          {detail && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl text-base font-bold text-primary-foreground"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    {detail.initials}
                  </div>
                  <div>
                    <DialogTitle>{detail.name}</DialogTitle>
                    <DialogDescription>
                      {detail.role} · {detail.voice}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between border-t border-border/60 pt-3">
                  <dt className="text-muted-foreground"><Mail className="mr-1 inline h-3.5 w-3.5" /> Email</dt>
                  <dd className="font-medium text-foreground">{detail.email}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Birthday</dt>
                  <dd className="font-medium text-foreground">{detail.birthday}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground"><Calendar className="mr-1 inline h-3.5 w-3.5" /> Joined</dt>
                  <dd className="font-medium text-foreground">
                    {new Date(detail.joinDate).toLocaleDateString("en-PH", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Attendance rate</dt>
                  <dd className="font-semibold text-primary">{detail.attendanceRate}%</dd>
                </div>
              </dl>
              <DialogFooter className="gap-2 sm:gap-2">
                <Button variant="outline" onClick={() => openEdit(detail)} className="gap-1">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  variant="outline"
                  onClick={() => remove(detail.id)}
                  className="gap-1 text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/edit sheet */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{editing.id ? "Edit member" : "Add member"}</SheetTitle>
            <SheetDescription>Member details are stored locally for this demo.</SheetDescription>
          </SheetHeader>
          <div className="mt-6 space-y-4 px-4">
            <div className="space-y-2">
              <Label>Full name</Label>
              <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Voice</Label>
                <Select
                  value={editing.voice}
                  onValueChange={(v) => setEditing({ ...editing, voice: v as Member["voice"] })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Soprano">Soprano</SelectItem>
                    <SelectItem value="Alto">Alto</SelectItem>
                    <SelectItem value="Tenor">Tenor</SelectItem>
                    <SelectItem value="Bass">Bass</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  value={editing.role}
                  onValueChange={(v) => setEditing({ ...editing, role: v as Member["role"] })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Member">Member</SelectItem>
                    <SelectItem value="Section Lead">Section Lead</SelectItem>
                    <SelectItem value="Conductor">Conductor</SelectItem>
                    <SelectItem value="Accompanist">Accompanist</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Birthday</Label>
                <Input
                  value={editing.birthday}
                  onChange={(e) => setEditing({ ...editing, birthday: e.target.value })}
                  placeholder="Apr 11"
                />
              </div>
              <div className="space-y-2">
                <Label>Join date</Label>
                <Input
                  type="date"
                  value={editing.joinDate.slice(0, 10)}
                  onChange={(e) => setEditing({ ...editing, joinDate: new Date(e.target.value).toISOString(), joined: e.target.value.slice(0, 4) })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Attendance rate (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={editing.attendanceRate}
                onChange={(e) => setEditing({ ...editing, attendanceRate: Number(e.target.value) })}
              />
            </div>
          </div>
          <SheetFooter className="mt-6 flex-row gap-2 px-4">
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={save} style={{ background: "var(--gradient-primary)" }}>
              {editing.id ? "Save" : "Add"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
