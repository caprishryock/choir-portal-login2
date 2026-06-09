import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { TrendingUp, Users2, UserMinus, Star } from "lucide-react";
import {
  generateAttendance,
  attendanceByWeek,
  statusDistribution,
  attendanceByVoice,
} from "@/lib/dummy-attendance";
import { useMembers } from "@/lib/members-store";

export const Route = createFileRoute("/admin/analytics")({
  head: () => ({
    meta: [
      { title: "Attendance Analytics — Choir Portal Admin" },
      { name: "description", content: "Visualize choir attendance trends and engagement." },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const members = useMembers();
  const attendance = useMemo(() => generateAttendance(12), []);
  const trend = useMemo(() => attendanceByWeek(attendance), [attendance]);
  const dist = useMemo(() => statusDistribution(attendance), [attendance]);
  const byVoice = useMemo(() => attendanceByVoice(attendance), [attendance]);

  const avg = Math.round(trend.reduce((a, b) => a + b.percent, 0) / trend.length);
  const absent = dist.find((d) => d.name === "Absent")?.value ?? 0;
  const totalRecords = dist.reduce((a, b) => a + b.value, 0);
  const absentPct = Math.round((absent / totalRecords) * 100);
  const best = trend.reduce((a, b) => (b.percent > a.percent ? b : a), trend[0]);

  const kpis = [
    { label: "Avg attendance", value: `${avg}%`, icon: TrendingUp, hint: "12-week rolling" },
    { label: "Active members", value: String(members.length), icon: Users2, hint: "On roster" },
    { label: "Absences", value: `${absentPct}%`, icon: UserMinus, hint: "of total marks" },
    { label: "Best week", value: `${best.percent}%`, icon: Star, hint: best.week },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance analytics</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Engagement trends across rehearsals, services, and special events.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-border/60 bg-card p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{k.label}</span>
              <k.icon className="h-4 w-4 text-primary" />
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">{k.value}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{k.hint}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div
          className="rounded-2xl border border-border/60 bg-card p-5 lg:col-span-2"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h2 className="text-base font-bold tracking-tight text-foreground">
            Attendance trend (last 12 weeks)
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ left: -16, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 270)" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" domain={[60, 100]} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="percent"
                  stroke="oklch(0.56 0.22 275)"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h2 className="text-base font-bold tracking-tight text-foreground">Status mix</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dist}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {dist.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div
          className="rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h2 className="text-base font-bold tracking-tight text-foreground">
            Engagement by voice section
          </h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byVoice} margin={{ left: -16, right: 12, top: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.01 270)" vertical={false} />
                <XAxis dataKey="voice" tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" />
                <YAxis tick={{ fontSize: 11 }} stroke="oklch(0.55 0.03 260)" domain={[0, 100]} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="rate" fill="oklch(0.56 0.22 275)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div
          className="rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h2 className="text-base font-bold tracking-tight text-foreground">
            Per-section participation
          </h2>
          <ul className="mt-5 space-y-4">
            {byVoice.map((v) => (
              <li key={v.voice}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-foreground">{v.voice}</span>
                  <span className="text-xs font-semibold text-primary">{v.rate}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${v.rate}%`, background: "var(--gradient-primary)" }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
