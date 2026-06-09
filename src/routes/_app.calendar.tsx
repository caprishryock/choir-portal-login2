import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  MapPin,
  Users2,
  X,
  Music,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { NewEventDialog } from "@/components/new-event-dialog";
import { events, eventTypeMeta, type ChoirEvent } from "@/lib/dummy-data";

export const Route = createFileRoute("/_app/calendar")({
  head: () => ({
    meta: [
      { title: "Event Calendar — Choir Portal" },
      { name: "description", content: "Choir practices, services, concerts, and events." },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [view, setView] = useState<"month" | "week">("month");
  const [selected, setSelected] = useState<ChoirEvent | null>(null);
  const [newEventOpen, setNewEventOpen] = useState(false);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, ChoirEvent[]>();
    events.forEach((e) => {
      const key = new Date(e.start).toDateString();
      const list = map.get(key) ?? [];
      list.push(e);
      map.set(key, list);
    });
    return map;
  }, []);

  const upcoming = [...events]
    .filter((e) => new Date(e.start).getTime() >= Date.now() - 3600_000)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .slice(0, 6);

  return (
    <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_320px]">
      <div className="flex flex-col gap-4">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-lg"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-9 rounded-lg text-sm font-semibold"
              onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
            >
              Today
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-lg"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <h2 className="ml-2 text-xl font-bold tracking-tight text-foreground">
              {cursor.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-border/60 bg-card p-0.5">
              {(["month", "week"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    view === v
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <Button
              onClick={() => setNewEventOpen(true)}
              className="h-9 rounded-lg text-sm font-semibold text-primary-foreground"
              style={{ background: "var(--gradient-primary)" }}
            >
              <Plus className="mr-1 h-4 w-4" /> New event
            </Button>
          </div>
        </div>

        {/* Calendar grid */}
        <div
          className="overflow-hidden rounded-2xl border border-border/60 bg-card"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          {view === "month" ? (
            <MonthGrid
              cursor={cursor}
              today={today}
              eventsByDay={eventsByDay}
              onSelect={setSelected}
            />
          ) : (
            <WeekGrid
              today={today}
              eventsByDay={eventsByDay}
              onSelect={setSelected}
            />
          )}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
          {Object.entries(eventTypeMeta).map(([k, m]) => (
            <span key={k} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${m.dot}`} />
              {m.label}
            </span>
          ))}
        </div>
      </div>

      {/* Upcoming */}
      <aside
        className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Upcoming events
        </h3>
        <ul className="flex flex-col gap-3">
          {upcoming.map((e) => {
            const meta = eventTypeMeta[e.type];
            const days = Math.max(
              0,
              Math.ceil((+new Date(e.start) - Date.now()) / 86400_000),
            );
            return (
              <li key={e.id}>
                <button
                  onClick={() => setSelected(e)}
                  className="group w-full rounded-xl border border-border/60 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.chip}`}>
                      {meta.label}
                    </span>
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `in ${days} days`}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-foreground group-hover:text-primary">
                    {e.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {e.location}
                  </p>
                  {e.attendance && (
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                      <Users2 className="h-3 w-3" /> {e.attendance}
                    </p>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Event Details Dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="overflow-hidden rounded-2xl p-0 sm:max-w-md [&>button]:hidden">
          {selected && (
            <>
              {/* Banner */}
              <div className="relative">
                {selected.image ? (
                  <img
                    src={selected.image}
                    alt={selected.title}
                    className="aspect-video w-full rounded-t-2xl object-cover"
                  />
                ) : (
                  <div
                    className={`flex aspect-video w-full items-center justify-center rounded-t-2xl ${eventTypeMeta[selected.type].chip}`}
                  >
                    <Music className="h-16 w-16 opacity-80" />
                  </div>
                )}
                <DialogPrimitive.Close
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70 focus:outline-none focus:ring-2 focus:ring-white/70"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              {/* Content */}
              <div className="p-6">
                <DialogHeader>
                  <span
                    className={`mb-1 w-fit rounded-full px-2 py-0.5 text-[10px] font-semibold ${eventTypeMeta[selected.type].chip}`}
                  >
                    {eventTypeMeta[selected.type].label}
                  </span>
                  <DialogTitle className="text-xl">{selected.title}</DialogTitle>
                  <DialogDescription>
                    {new Date(selected.start).toLocaleString("en-PH", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </DialogDescription>
                </DialogHeader>
                <div className="mt-4 space-y-3 text-sm">
                  <p className="text-foreground/80">{selected.description}</p>
                  <dl className="space-y-2 rounded-xl bg-muted/50 p-3 text-xs">
                    <Field k="Location" v={selected.location} />
                    <Field k="Section" v={selected.section} />
                    <Field k="Organizer" v={selected.organizer} />
                    {selected.attendance && <Field k="Attendance" v={selected.attendance} />}
                  </dl>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* New Event Dialog */}
      <NewEventDialog isOpen={newEventOpen} onClose={() => setNewEventOpen(false)} />
    </div>
  );
}

function Field({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-semibold text-foreground">{v}</dd>
    </div>
  );
}

function MonthGrid({
  cursor,
  today,
  eventsByDay,
  onSelect,
}: {
  cursor: Date;
  today: Date;
  eventsByDay: Map<string, ChoirEvent[]>;
  onSelect: (e: ChoirEvent) => void;
}) {
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const startWeekday = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells: { date: Date; inMonth: boolean }[] = [];
  for (let i = startWeekday - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, prevMonthDays - i), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    const last = cells[cells.length - 1].date;
    cells.push({ date: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1), inMonth: false });
  }

  return (
    <div>
      <div className="grid grid-cols-7 border-b border-border/60 bg-muted/30 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="py-2.5">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((c, i) => {
          const key = c.date.toDateString();
          const dayEvents = eventsByDay.get(key) ?? [];
          const isToday = c.date.toDateString() === today.toDateString();
          return (
            <div
              key={i}
              className={`min-h-24 border-b border-r border-border/60 p-1.5 sm:min-h-28 ${
                !c.inMonth ? "bg-muted/20" : ""
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                    isToday
                      ? "bg-primary text-primary-foreground"
                      : c.inMonth
                        ? "text-foreground"
                        : "text-muted-foreground/50"
                  }`}
                >
                  {c.date.getDate()}
                </span>
              </div>
              <div className="mt-1 flex flex-col gap-1">
                {dayEvents.slice(0, 3).map((e) => {
                  const meta = eventTypeMeta[e.type];
                  return (
                    <button
                      key={e.id}
                      onClick={() => onSelect(e)}
                      className={`flex items-center gap-1 truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold ${meta.chip} hover:brightness-95`}
                    >
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dot}`} />
                      <span className="truncate">{e.title}</span>
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <span className="px-1 text-[10px] text-muted-foreground">
                    +{dayEvents.length - 3} more
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekGrid({
  today,
  eventsByDay,
  onSelect,
}: {
  today: Date;
  eventsByDay: Map<string, ChoirEvent[]>;
  onSelect: (e: ChoirEvent) => void;
}) {
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });

  return (
    <div className="grid grid-cols-7">
      {days.map((d) => {
        const list = eventsByDay.get(d.toDateString()) ?? [];
        const isToday = d.toDateString() === today.toDateString();
        return (
          <div key={d.toISOString()} className="min-h-72 border-r border-border/60 p-2 last:border-r-0">
            <div className="mb-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {d.toLocaleDateString("en-PH", { weekday: "short" })}
              </p>
              <p
                className={`text-lg font-bold ${isToday ? "text-primary" : "text-foreground"}`}
              >
                {d.getDate()}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              {list.map((e) => {
                const meta = eventTypeMeta[e.type];
                return (
                  <button
                    key={e.id}
                    onClick={() => onSelect(e)}
                    className={`rounded-md p-2 text-left ${meta.chip} hover:brightness-95`}
                  >
                    <p className="text-[10px] font-semibold">
                      {new Date(e.start).toLocaleTimeString("en-PH", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-xs font-semibold leading-tight">{e.title}</p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}