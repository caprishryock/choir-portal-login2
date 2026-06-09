import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Ticket, ArrowUpRight } from "lucide-react";
import { events, eventTypeMeta } from "@/lib/dummy-data";
import choirHero from "@/assets/choir-hero.jpg";

export const Route = createFileRoute("/_app/public-events")({
  head: () => ({
    meta: [
      { title: "Public Events — Choir Portal" },
      { name: "description", content: "Public concerts, services, and outreach events." },
    ],
  }),
  component: PublicEventsPage,
});

const tabs = ["All", "Concerts", "Services", "Outreach"] as const;

function PublicEventsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");

  const filtered = events.filter((e) => {
    if (tab === "All") return ["concert", "service", "ministry"].includes(e.type);
    if (tab === "Concerts") return e.type === "concert";
    if (tab === "Services") return e.type === "service";
    if (tab === "Outreach") return e.type === "ministry";
    return false;
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Public Events</h1>
        <p className="max-w-xl text-sm text-muted-foreground">
          Open performances, liturgical services, and community ministry — everyone is
          welcome to join us.
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full border border-border/60 px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === t
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((e) => {
          const meta = eventTypeMeta[e.type];
          const dt = new Date(e.start);
          const isTicketed = e.type === "concert";
          return (
            <article
              key={e.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:-translate-y-1 hover:shadow-lg"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="relative h-40 overflow-hidden">
                <img
                  src={choirHero}
                  alt={e.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-lg bg-card/90 px-2.5 py-1 text-xs font-bold tracking-tight text-foreground backdrop-blur">
                  {dt.toLocaleDateString("en-PH", { month: "short", day: "numeric" })}
                </span>
                <span
                  className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.chip}`}
                >
                  {meta.label}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-base font-bold tracking-tight text-foreground">
                  {e.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> {e.location}
                </p>
                <p className="mt-3 line-clamp-2 flex-1 text-sm text-foreground/80">
                  {e.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                    <Ticket className="h-3.5 w-3.5" />
                    {isTicketed ? "Ticketed · Free entry" : "Free · Open to all"}
                  </span>
                  <button className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                    Details <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
          No events in this category yet.
        </div>
      )}
    </div>
  );
}
