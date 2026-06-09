import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  CalendarClock,
  Music4,
  Users2,
  Clock3,
  Mic2,
  Church,
  Music,
  Trophy,
  GraduationCap,
  Cake,
  HeartHandshake,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { EventType } from "@/lib/dummy-data";
import { useAuth } from "@/lib/auth";
import { announcements, events, eventTypeMeta } from "@/lib/dummy-data";
import { useMembers } from "@/lib/members-store";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Choir Portal" },
      { name: "description", content: "Today's choir overview, rehearsals, and announcements." },
    ],
  }),
  component: DashboardPage,
});

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const eventTypeFallback: Record<EventType, { icon: LucideIcon; bg: string; fg: string }> = {
  practice: { icon: Mic2, bg: "bg-[oklch(0.95_0.04_275)]", fg: "text-[oklch(0.38_0.18_275)]" },
  service: { icon: Church, bg: "bg-[oklch(0.95_0.05_155)]", fg: "text-[oklch(0.38_0.14_155)]" },
  concert: { icon: Music, bg: "bg-[oklch(0.96_0.04_310)]", fg: "text-[oklch(0.40_0.18_310)]" },
  competition: { icon: Trophy, bg: "bg-[oklch(0.96_0.05_70)]", fg: "text-[oklch(0.42_0.14_70)]" },
  workshop: { icon: GraduationCap, bg: "bg-[oklch(0.95_0.04_230)]", fg: "text-[oklch(0.38_0.14_230)]" },
  birthday: { icon: Cake, bg: "bg-[oklch(0.96_0.04_350)]", fg: "text-[oklch(0.45_0.15_350)]" },
  ministry: { icon: HeartHandshake, bg: "bg-[oklch(0.95_0.04_200)]", fg: "text-[oklch(0.38_0.13_200)]" },
};

function DashboardPage() {
  const { user } = useAuth();
  const members = useMembers();

  // Track client-side mount for skeleton state (data hydrates from localStorage on client).
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
  }, []);

  const upcoming = [...events]
    .filter((e) => new Date(e.start).getTime() >= Date.now() - 3600_000)
    .sort((a, b) => +new Date(a.start) - +new Date(b.start))
    .slice(0, 5);
  const latest = announcements.slice(0, 3);

  let activeMembersValue = 0;
  try {
    activeMembersValue = Array.isArray(members) ? members.length : 0;
  } catch {
    activeMembersValue = 0;
  }

  let upcomingEventsValue = 0;
  try {
    const now = Date.now();
    upcomingEventsValue = events.filter(
      (e) => new Date(e.start).getTime() >= now,
    ).length;
  } catch {
    upcomingEventsValue = 0;
  }

  const stats: Array<{
    label: string;
    value: string;
    icon: typeof Users2;
    loading?: boolean;
  }> = [
    {
      label: "Active members",
      value: String(activeMembersValue),
      icon: Users2,
      loading: !ready,
    },
    {
      label: "Upcoming events",
      value: String(upcomingEventsValue),
      icon: CalendarClock,
      loading: !ready,
    },
    { label: "Hours this week", value: "9.5", icon: Clock3 },
    { label: "Pieces in rotation", value: "18", icon: Music4 },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">

      {/* Hero */}
      <section
        className="overflow-hidden rounded-2xl border border-border/60 p-6 sm:p-8"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.97 0.02 275), oklch(0.96 0.03 310))",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {new Date().toLocaleDateString("en-PH", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {greeting()}, {user?.name.split(" ")[0]}.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              You have {upcoming.length} upcoming events on your schedule. The Easter
              Vigil concert program is in final polish — keep the momentum.
            </p>
          </div>
          <Link
            to="/calendar"
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:self-end"
          >
            View full calendar <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
            <div className="mt-2 text-2xl font-bold tracking-tight text-foreground">
              {s.loading ? <Skeleton className="h-7 w-12" /> : s.value}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {/* Up next */}
        <div
          className="rounded-2xl border border-border/60 bg-card p-5 lg:col-span-2"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-foreground">Up next</h2>
            <Link
              to="/calendar"
              className="text-xs font-semibold text-primary hover:underline"
            >
              See all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-border/60">
            {upcoming.map((e) => {
              const meta = eventTypeMeta[e.type];
              const fb = eventTypeFallback[e.type];
              const FallbackIcon = fb.icon;
              const dt = new Date(e.start);
              const img = (e as { image?: string }).image;
              return (
                <li key={e.id} className="flex items-start gap-3 py-3 sm:gap-4">
                  {img ? (
                    <img
                      src={img}
                      alt=""
                      loading="lazy"
                      className="h-12 w-12 shrink-0 rounded-md object-cover sm:h-14 sm:w-14"
                    />
                  ) : (
                    <div
                      aria-hidden
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-md sm:h-14 sm:w-14 ${fb.bg}`}
                    >
                      <FallbackIcon className={`h-5 w-5 ${fb.fg}`} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {e.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {dt.toLocaleDateString("en-PH", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      · {dt.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}{" "}
                      · {e.location}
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

        {/* Latest announcements */}
        <div
          className="rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold tracking-tight text-foreground">Latest</h2>
            <Link
              to="/announcements"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="mt-4 space-y-4">
            {latest.map((a) => (
              <li key={a.id}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {a.category}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{a.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {a.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
