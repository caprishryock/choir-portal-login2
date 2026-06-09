import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Users2,
  CalendarClock,
  Megaphone,
  CheckCircle2,
  Sparkles,
  ClipboardCheck,
  Cake,
  Activity,
  ArrowUpRight,
  ChevronDown,
  Settings2,
  Mail,
  MessageSquare,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { events, birthdays, adminActivity, eventTypeMeta } from "@/lib/dummy-data";
import { useMembers } from "@/lib/members-store";
import { useSimulationLogs, clearSimulationLogs } from "@/lib/simulation-log";
import { generateAttendance, attendanceByWeek, memberAttendanceRate } from "@/lib/dummy-attendance";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Choir Portal" },
      { name: "description", content: "Overview of choir activity, attendance, events, and announcements." },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const members = useMembers();
  const simLogs = useSimulationLogs();
  const [logsOpen, setLogsOpen] = useState(false);
  const attendance = useMemo(() => generateAttendance(12), []);
  const trend = useMemo(() => attendanceByWeek(attendance), [attendance]);
  const avgAttendance = Math.round(trend.reduce((a, b) => a + b.percent, 0) / trend.length);

  const upcoming = [...events]
    .filter((e) => new Date(e.start).getTime() >= Date.now() - 3600_000)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .slice(0, 4);

  const monthlyStats = [
    { month: "Oct", rehearsals: 8, services: 4 },
    { month: "Nov", rehearsals: 9, services: 4 },
    { month: "Dec", rehearsals: 7, services: 5 },
    { month: "Jan", rehearsals: 8, services: 4 },
    { month: "Feb", rehearsals: 9, services: 4 },
    { month: "Mar", rehearsals: 10, services: 5 },
  ];

  const stats = [
    { label: "Total members", value: String(members.length), icon: Users2, hint: "Active roster" },
    { label: "Active this week", value: String(members.length - 2), icon: CheckCircle2, hint: "Attended ≥1 event" },
    { label: "Attendance rate", value: `${avgAttendance}%`, icon: ClipboardCheck, hint: "12-week average" },
    { label: "Upcoming events", value: String(upcoming.length), icon: CalendarClock, hint: "Next 14 days" },
    { label: "Pending posts", value: "2", icon: Megaphone, hint: "Draft announcements" },
  ];

  const quickActions = [
    { label: "New announcement", icon: Megaphone, to: "/admin/announcements" },
    { label: "New event", icon: CalendarClock, to: "/admin/events" },
    { label: "Mark attendance", icon: ClipboardCheck, to: "/admin/attendance" },
    { label: "AI generator", icon: Sparkles, to: "/admin/ai-generator" },
  ] as const;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Hero */}
      <section
        className="overflow-hidden rounded-2xl border border-border/60 p-6 sm:p-8"
        style={{
          background: "linear-gradient(135deg, oklch(0.97 0.02 275), oklch(0.96 0.03 310))",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {new Date().toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" })}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Welcome back, Administrator.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {members.length} members on the roster · {upcoming.length} upcoming events ·{" "}
              {avgAttendance}% average attendance this quarter.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((a) => (
              <Link
                key={a.label}
                to={a.to}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-card px-3 py-2 text-xs font-semibold text-foreground transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <a.icon className="h-3.5 w-3.5 text-primary" />
                {a.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-border/60 bg-card p-4 sm:p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{s.label}</span>
              <s.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-foreground">{s.value}</div>
            <p className="mt-1 text-[11px] text-muted-foreground">{s.hint}</p>
          </div>
        ))}
      </section>

      {/* Charts */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div
          className="rounded-2xl border border-border/60 bg-card p-5 lg:col-span-2"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold tracking-tight text-foreground">
                Attendance trend
              </h2>
              <p className="text-xs text-muted-foreground">Weekly rehearsal attendance %</p>
            </div>
            <Link to="/admin/analytics" className="text-xs font-semibold text-primary hover:underline">
              See analytics
            </Link>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ left: -16, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 270)" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" domain={[60, 100]} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid oklch(0.92 0.01 270)",
                    boxShadow: "var(--shadow-card)",
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="percent"
                  stroke="oklch(0.56 0.22 275)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "oklch(0.56 0.22 275)" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-foreground">Monthly activity</h2>
            <span className="text-xs text-muted-foreground">6 months</span>
          </div>
          <div className="mt-4 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats} margin={{ left: -16, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 270)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid oklch(0.92 0.01 270)",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="rehearsals" fill="oklch(0.56 0.22 275)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="services" fill="oklch(0.62 0.15 155)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Bottom row */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div
          className="rounded-2xl border border-border/60 bg-card p-5 lg:col-span-2"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-foreground">
              Upcoming rehearsals & events
            </h2>
            <Link to="/admin/events" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Manage <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border/60">
            {upcoming.map((e) => {
              const meta = eventTypeMeta[e.type];
              const dt = new Date(e.start);
              return (
                <li key={e.id} className="flex items-start gap-3 py-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${meta.dot}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{e.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {dt.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" })}{" "}
                      · {dt.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })} · {e.location}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${meta.chip}`}>
                    {meta.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <div
            className="rounded-2xl border border-border/60 bg-card p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
              <Cake className="h-4 w-4 text-primary" />
              Birthdays this month
            </h2>
            <ul className="mt-3 space-y-2.5">
              {birthdays.map((b) => (
                <li key={b.name} className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{b.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(b.date).toLocaleDateString("en-PH", { month: "short", day: "numeric" })} · {b.voice}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className="rounded-2xl border border-border/60 bg-card p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
              <Activity className="h-4 w-4 text-primary" />
              Recent admin activity
            </h2>
            <ul className="mt-3 space-y-3">
              {adminActivity.slice(0, 4).map((a) => (
                <li key={a.id} className="text-xs">
                  <p className="text-foreground">
                    <span className="font-semibold">{a.action}</span>{" "}
                    <span className="text-muted-foreground">— {a.target}</span>
                  </p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                    {new Date(a.timestamp).toLocaleString("en-PH", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Top performers - using attendance util */}
      <section
        className="rounded-2xl border border-border/60 bg-card p-5"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold tracking-tight text-foreground">Top attendance</h2>
          <span className="text-xs text-muted-foreground">Last 12 weeks</span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {members
            .map((m) => ({ ...m, rate: memberAttendanceRate(attendance, m.id) }))
            .sort((a, b) => b.rate - a.rate)
            .slice(0, 4)
            .map((m) => (
              <div key={m.id} className="rounded-xl border border-border/60 bg-muted/30 p-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[11px] font-bold text-primary-foreground"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    {m.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{m.name}</p>
                    <p className="text-[11px] text-muted-foreground">{m.voice}</p>
                  </div>
                </div>
                <div className="mt-2 text-right text-lg font-bold text-primary">{m.rate}%</div>
              </div>
            ))}
        </div>
      </section>

      {/* Simulation logs — discreet bottom drawer */}
      <section className="mt-2 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => setLogsOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          aria-expanded={logsOpen}
        >
          <Settings2 className="h-3 w-3" />
          {logsOpen ? "Hide" : "View"} Simulation Logs
          {simLogs.length > 0 && (
            <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
              {simLogs.length}
            </span>
          )}
          <ChevronDown
            className={`h-3 w-3 transition-transform ${logsOpen ? "rotate-180" : ""}`}
          />
        </button>
        <div
          className={`grid w-full overflow-hidden transition-all duration-300 ease-out ${
            logsOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0">
            <div className="rounded-xl border border-border/60 bg-card/60 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Simulation logs
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Session-only · simulated SMS &amp; email confirmations for testing.
                  </p>
                </div>
                {simLogs.length > 0 && (
                  <button
                    type="button"
                    onClick={clearSimulationLogs}
                    className="text-[11px] font-medium text-muted-foreground hover:text-destructive"
                  >
                    Clear
                  </button>
                )}
              </div>
              {simLogs.length === 0 ? (
                <p className="mt-3 text-xs text-muted-foreground">No simulated messages yet.</p>
              ) : (
                <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                  {simLogs.map((log) => {
                    const Icon = log.channel === "sms" ? MessageSquare : Mail;
                    return (
                      <li
                        key={log.id}
                        className="rounded-lg border border-border/40 bg-background/60 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                            <Icon className="h-3 w-3" />
                            {log.channel}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(log.timestamp).toLocaleString("en-PH", {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-foreground">
                          To: <span className="font-mono">{log.recipient}</span>
                          {log.subject && (
                            <span className="ml-2 text-muted-foreground">· {log.subject}</span>
                          )}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                          {log.body}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
