import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  
  Search,
  Calendar as CalendarIcon,
  Cake,
  Users2,
  ArrowRight,
  Inbox,
  Clock,
  User as UserIcon,
  Mic2,
  Church,
  Music,
  HeartHandshake,
  Trophy,
  Megaphone,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { birthdays, events } from "@/lib/dummy-data";
import {
  fetchPublishedAnnouncements,
  type AnnouncementCategory,
  type AnnouncementRow,
} from "@/lib/announcements";
import { RSVPDialog } from "@/components/rsvp-dialog";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/announcements")({
  head: () => ({
    meta: [
      { title: "Announcements — Choir Portal" },
      { name: "description", content: "Reminders, schedules, and updates from your choir." },
    ],
  }),
  component: AnnouncementsPage,
});

const categories = [
  "All",
  "Rehearsal",
  "Service",
  "Concert",
  "Ministry",
  "Competition",
  "Notice",
] as const;

const priorityDot: Record<string, string> = {
  high: "bg-[oklch(0.62_0.22_25)]",
  normal: "bg-[oklch(0.62_0.15_155)]",
  low: "bg-muted-foreground",
};

const categoryFallback: Record<
  AnnouncementCategory,
  { icon: LucideIcon; bg: string; fg: string }
> = {
  Rehearsal: { icon: Mic2, bg: "bg-[oklch(0.95_0.04_275)]", fg: "text-[oklch(0.38_0.18_275)]" },
  Service: { icon: Church, bg: "bg-[oklch(0.95_0.05_155)]", fg: "text-[oklch(0.38_0.14_155)]" },
  Concert: { icon: Music, bg: "bg-[oklch(0.96_0.04_310)]", fg: "text-[oklch(0.40_0.18_310)]" },
  Ministry: {
    icon: HeartHandshake,
    bg: "bg-[oklch(0.95_0.04_200)]",
    fg: "text-[oklch(0.38_0.13_200)]",
  },
  Competition: { icon: Trophy, bg: "bg-[oklch(0.96_0.05_70)]", fg: "text-[oklch(0.42_0.14_70)]" },
  Notice: {
    icon: Megaphone,
    bg: "bg-[oklch(0.95_0.04_230)]",
    fg: "text-[oklch(0.38_0.14_230)]",
  },
};

function AnnouncementsPage() {
  const [active, setActive] = useState<(typeof categories)[number]>("All");
  const [query, setQuery] = useState("");
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const { user } = useAuth();
  const [defaultFirst, defaultLast] = (user?.name ?? "").split(" ").length > 1
    ? [user!.name.split(" ").slice(0, -1).join(" "), user!.name.split(" ").slice(-1).join(" ")]
    : [user?.name ?? "", ""];

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["announcements", "published"],
    queryFn: fetchPublishedAnnouncements,
  });

  // Pick featured (most recently updated)
  const featured = useMemo(() => {
    const candidates = rows.filter((r) => r.featured);
    if (!candidates.length) return null;
    return [...candidates].sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at))[0];
  }, [rows]);

  // Dedupe featured from feed
  const feedRows = useMemo(
    () => rows.filter((r) => !featured || r.id !== featured.id),
    [rows, featured],
  );

  const filtered = useMemo(() => {
    return feedRows.filter((a) => {
      const matchCat = active === "All" || a.category === active;
      const matchQuery =
        !query ||
        a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.description.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [feedRows, active, query]);

  const thisWeek = filtered.filter((a) => {
    const diff = +new Date(a.event_date) - Date.now();
    return diff > 0 && diff < 7 * 86400_000;
  });
  const rest = filtered;


  const nextRehearsal = events.find((e) => e.type === "practice");
  const nextService = events.find((e) => e.type === "service");

  const clearFilters = () => {
    setActive("All");
    setQuery("");
  };

  return (
    <>
      <RSVPDialog
        isOpen={rsvpOpen}
        onClose={() => setRsvpOpen(false)}
        eventTitle={featured?.title ?? "Featured event"}
        defaultFirstName={defaultFirst}
        defaultLastName={defaultLast}
      />
      <div className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          {/* Featured hero */}
          {featured && (
            <section
              className="relative overflow-hidden rounded-2xl border border-border/60"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="grid sm:grid-cols-[1.2fr_1fr]">
                <div className="relative min-h-48 sm:min-h-72">
                  {featured.image_url ? (
                    <img
                      src={featured.image_url}
                      alt={featured.title}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <FallbackTile category={featured.category} className="absolute inset-0" iconSize="lg" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-foreground/40 via-foreground/10 to-transparent" />
                </div>
                <div className="flex flex-col justify-center bg-card p-6 sm:p-8">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary">
                    Featured · {featured.category}
                  </span>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {featured.title}
                  </h2>
                  <p className="mt-2 text-sm italic text-muted-foreground">{featured.description}</p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {new Date(featured.event_date).toLocaleString("en-PH", {
                      weekday: "long",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button
                      onClick={() => setRsvpOpen(true)}
                      className="h-10 rounded-lg px-5 text-sm font-semibold text-primary-foreground"
                      style={{ background: "var(--gradient-primary)" }}
                    >
                      RSVP
                    </Button>
                    <Button variant="outline" className="h-10 rounded-lg px-5 text-sm font-semibold">
                      View details
                    </Button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Search + filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search announcements"
                className="h-10 rounded-lg border-border/60 bg-card pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActive(c)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active === c
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
                  } border border-border/60`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>




          {/* This week */}
          {!isLoading && thisWeek.length > 0 && (
            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Upcoming this week
              </h3>
              <div className="flex flex-col gap-3">
                {thisWeek.map((a, i) => (
                  <AnnouncementCard key={a.id} a={a} index={i} />
                ))}
              </div>
            </section>
          )}

          {/* All */}
          <section>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              All announcements
            </h3>
            <div className="flex flex-col gap-3">
              {isLoading &&
                Array.from({ length: 4 }).map((_, i) => <AnnouncementCardSkeleton key={i} />)}
              {!isLoading && rest.map((a, i) => <AnnouncementCard key={a.id} a={a} index={i} />)}
              {!isLoading && filtered.length === 0 && <EmptyState onClear={clearFilters} />}
            </div>
          </section>
        </div>

        {/* Side panel */}
        <aside className="hidden flex-col gap-4 xl:flex">
          <SidePanelCard title="Next rehearsal" icon={<CalendarIcon className="h-4 w-4" />}>
            {nextRehearsal && (
              <>
                <p className="text-sm font-semibold text-foreground">{nextRehearsal.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(nextRehearsal.start).toLocaleString("en-PH", {
                    weekday: "long",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <p className="text-xs text-muted-foreground">{nextRehearsal.location}</p>
              </>
            )}
          </SidePanelCard>

          <SidePanelCard title="Next service" icon={<CalendarIcon className="h-4 w-4" />}>
            {nextService && (
              <>
                <p className="text-sm font-semibold text-foreground">{nextService.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(nextService.start).toLocaleString("en-PH", {
                    weekday: "long",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <p className="text-xs text-muted-foreground">{nextService.location}</p>
              </>
            )}
          </SidePanelCard>

          <SidePanelCard title="Quick stats" icon={<Users2 className="h-4 w-4" />}>
            <dl className="space-y-2 text-xs">
              <Row k="Active members" v="42" />
              <Row k="Voices" v="4 sections" />
              <Row k="Next concert" v="in 7 days" />
              <Row k="Repertoire" v="18 pieces" />
            </dl>
          </SidePanelCard>

          <SidePanelCard title="Birthdays this month" icon={<Cake className="h-4 w-4" />}>
            <ul className="space-y-2">
              {birthdays.map((b) => (
                <li key={b.name} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">{b.name}</span>
                  <span className="text-muted-foreground">
                    {new Date(b.date).toLocaleDateString("en-PH", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </SidePanelCard>

          <MiniCalendar />
        </aside>
      </div>
    </>
  );
}

function FallbackTile({
  category,
  className = "",
  iconSize = "md",
}: {
  category: AnnouncementCategory;
  className?: string;
  iconSize?: "md" | "lg";
}) {
  const meta = categoryFallback[category];
  const Icon = meta.icon;
  return (
    <div className={`flex items-center justify-center ${meta.bg} ${className}`}>
      <Icon className={`${meta.fg} ${iconSize === "lg" ? "h-20 w-20" : "h-10 w-10"}`} />
    </div>
  );
}

function AnnouncementCard({ a, index = 0 }: { a: AnnouncementRow; index?: number }) {
  const dt = new Date(a.event_date);
  return (
    <article
      className="group flex animate-fade-in flex-col gap-4 overflow-hidden rounded-2xl border border-border/60 bg-card/80 p-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:flex-row"
      style={{ boxShadow: "var(--shadow-card)", animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-xl border border-border/60 shadow-sm sm:w-36 md:w-44">
        {a.image_url ? (
          <img
            src={a.image_url}
            alt={a.title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <FallbackTile category={a.category} className="absolute inset-0" />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${priorityDot[a.priority]}`} />
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
            {a.category}
          </span>
        </div>
        <h4 className="mt-2 line-clamp-2 text-base font-bold tracking-tight text-foreground sm:text-lg">
          {a.title}
        </h4>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="h-3 w-3" />
            {dt.toLocaleDateString("en-PH", { month: "short", day: "numeric" })}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {dt.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" })}
          </span>
          <span className="inline-flex items-center gap-1">
            <UserIcon className="h-3 w-3" />
            {a.author}
          </span>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/80">
          {a.description}
        </p>
        <div className="mt-3">
          <button className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80">
            Read more
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </article>
  );
}

function AnnouncementCardSkeleton() {
  return (
    <div
      className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card/80 p-4 sm:flex-row"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <Skeleton className="aspect-square w-full shrink-0 rounded-xl sm:w-36 md:w-44" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
    </div>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-card/40 px-6 py-14 text-center">
      <div
        className="flex h-16 w-16 items-center justify-center rounded-full text-primary-foreground"
        style={{ background: "var(--gradient-primary)" }}
      >
        <Inbox className="h-7 w-7" />
      </div>
      <h4 className="text-base font-bold tracking-tight text-foreground">No announcements yet</h4>
      <p className="max-w-sm text-sm text-muted-foreground">
        Nothing matches your current search or filters. Try clearing them to see everything from your choir.
      </p>
      <Button variant="outline" onClick={onClear} className="mt-1 h-9 rounded-lg px-4 text-xs font-semibold">
        Clear filters
      </Button>
    </div>
  );
}

function SidePanelCard({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-2xl border border-border/60 bg-card p-4"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <h4 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {icon}
        {title}
      </h4>
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-semibold text-foreground">{v}</dd>
    </div>
  );
}

function MiniCalendar() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const first = new Date(year, month, 1);
  const startWeekday = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: startWeekday }, () => null as number | null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div
      className="rounded-2xl border border-border/60 bg-card p-4"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <h4 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {today.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}
      </h4>
      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-muted-foreground">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
        {cells.map((d, i) => {
          const isToday = d === today.getDate();
          return (
            <span
              key={i}
              className={`flex aspect-square items-center justify-center rounded-md ${
                isToday
                  ? "bg-primary font-bold text-primary-foreground"
                  : d
                    ? "text-foreground hover:bg-accent"
                    : "text-transparent"
              }`}
            >
              {d ?? "·"}
            </span>
          );
        })}
      </div>
    </div>
  );
}
