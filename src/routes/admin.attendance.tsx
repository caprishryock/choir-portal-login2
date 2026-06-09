import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, CheckCheck, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { events } from "@/lib/dummy-data";
import { useMembers } from "@/lib/members-store";
import { useLocalState } from "@/lib/admin-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/attendance")({
  head: () => ({
    meta: [
      { title: "Attendance — Choir Portal Admin" },
      { name: "description", content: "Track and manage rehearsal attendance." },
    ],
  }),
  component: AttendancePage,
});

type Status = "Present" | "Made Up" | "Absent";
const statuses: { value: Status; label: string; className: string }[] = [
  { value: "Present", label: "Present", className: "bg-[oklch(0.95_0.05_155)] text-[oklch(0.38_0.14_155)] data-[active=true]:bg-[oklch(0.62_0.15_155)] data-[active=true]:text-white" },
  { value: "Made Up", label: "Made Up", className: "bg-[oklch(0.96_0.06_75)] text-[oklch(0.42_0.16_75)] data-[active=true]:bg-[oklch(0.72_0.17_75)] data-[active=true]:text-white" },
  { value: "Absent", label: "Absent", className: "bg-[oklch(0.96_0.04_25)] text-[oklch(0.45_0.18_25)] data-[active=true]:bg-[oklch(0.65_0.20_25)] data-[active=true]:text-white" },
];

function AttendancePage() {
  const members = useMembers();
  const rehearsals = useMemo(
    () =>
      events
        .filter((e) => e.type === "practice" || e.type === "service")
        .sort((a, b) => +new Date(b.start) - +new Date(a.start)),
    [],
  );
  const [rehearsalId, setRehearsalId] = useState(rehearsals[0]?.id ?? "");
  const [marks, setMarks] = useLocalState<Record<string, Record<string, Status>>>(
    "choir-admin-attendance",
    {},
  );
  const [voiceFilter, setVoiceFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const current = marks[rehearsalId] ?? {};
  const setStatus = (memberId: string, status: Status) => {
    setMarks((prev) => ({
      ...prev,
      [rehearsalId]: { ...(prev[rehearsalId] ?? {}), [memberId]: status },
    }));
  };

  const filtered = members.filter((m) => {
    if (voiceFilter !== "all" && m.voice !== voiceFilter) return false;
    if (query && !m.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const counts = members.reduce(
    (acc, m) => {
      const s = current[m.id];
      if (s) acc[s] += 1;
      return acc;
    },
    { Present: 0, "Made Up": 0, Absent: 0 } as Record<Status, number>,
  );

  const totalMarked = counts.Present + counts["Made Up"] + counts.Absent;
  const overall = totalMarked
    ? Math.round(((counts.Present + counts["Made Up"]) / totalMarked) * 100)
    : 0;

  const markAll = (status: Status) => {
    const next: Record<string, Status> = {};
    for (const m of members) next[m.id] = status;
    setMarks((prev) => ({ ...prev, [rehearsalId]: next }));
  };

  const clearAll = () => {
    setMarks((prev) => ({ ...prev, [rehearsalId]: {} }));
  };

  const summary = [
    { label: "Present", value: counts.Present, color: "oklch(0.62 0.15 155)" },
    { label: "Made Up", value: counts["Made Up"], color: "oklch(0.72 0.17 75)" },
    { label: "Absent", value: counts.Absent, color: "oklch(0.65 0.20 25)" },
    { label: "Overall %", value: `${overall}%`, color: "oklch(0.56 0.22 275)" },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Mark each member Present, Made Up, or Absent for the selected rehearsal.
        </p>
      </header>

      {/* Rehearsal selector */}
      <div
        className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4 sm:flex-row sm:items-center"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Rehearsal / service
          </p>
          <Select value={rehearsalId} onValueChange={setRehearsalId}>
            <SelectTrigger className="mt-1 w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {rehearsals.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.title} —{" "}
                  {new Date(r.start).toLocaleDateString("en-PH", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => markAll("Present")} className="gap-1">
            <CheckCheck className="h-3.5 w-3.5" /> Mark all present
          </Button>
          <Button variant="outline" size="sm" onClick={clearAll} className="gap-1">
            <RotateCcw className="h-3.5 w-3.5" /> Clear
          </Button>
        </div>
      </div>

      {/* Summary */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {summary.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border/60 bg-card p-4"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </section>

      {/* Filters */}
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
        <Select value={voiceFilter} onValueChange={setVoiceFilter}>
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

      {/* Table */}
      <div
        className="overflow-hidden rounded-2xl border border-border/60 bg-card"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 bg-muted/30 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3">Member</th>
              <th className="px-5 py-3">Voice</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {filtered.map((m) => {
              const status = current[m.id];
              return (
                <tr key={m.id} className="hover:bg-muted/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-primary-foreground"
                        style={{ background: "var(--gradient-primary)" }}
                      >
                        {m.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{m.name}</p>
                        <p className="text-[11px] text-muted-foreground">{m.role}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{m.voice}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {statuses.map((s) => (
                        <button
                          key={s.value}
                          type="button"
                          data-active={status === s.value}
                          onClick={() => setStatus(m.id, s.value)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                            s.className,
                          )}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
