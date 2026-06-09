import { Bell, Search, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";

const titles: Record<string, { title: string; crumb: string }> = {
  "/admin/dashboard": { title: "Admin Dashboard", crumb: "Overview" },
  "/admin/announcements": { title: "Manage Announcements", crumb: "Communications" },
  "/admin/events": { title: "Manage Events", crumb: "Schedule" },
  "/admin/attendance": { title: "Attendance", crumb: "Engagement" },
  "/admin/members": { title: "Members", crumb: "Roster" },
  "/admin/ai-generator": { title: "AI Announcement Generator", crumb: "AI tools" },
  "/admin/analytics": { title: "Attendance Analytics", crumb: "Insights" },
  "/admin/settings": { title: "Settings", crumb: "Workspace" },
};

export function AdminHeader() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const meta = titles[pathname] ?? { title: "Admin Workspace", crumb: "—" };
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const dateLabel = now.toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const timeLabel = now.toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit" });

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
      <SidebarTrigger className="-ml-1" />

      <div className="hidden min-w-0 flex-col leading-tight md:flex">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Admin · {meta.crumb}
        </span>
        <h1 className="truncate text-sm font-bold tracking-tight text-foreground">
          {meta.title}
        </h1>
      </div>

      <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
        <div className="relative hidden w-full max-w-xs md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search members, events, announcements…"
            className="h-9 rounded-lg border-border/60 bg-muted/50 pl-9 text-sm"
          />
        </div>

        <span className="hidden whitespace-nowrap rounded-lg border border-border/60 bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground lg:inline">
          {dateLabel} · {timeLabel}
        </span>

        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-card text-muted-foreground transition-colors hover:bg-accent"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
        </button>

        <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card py-1.5 pl-1.5 pr-3">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-md text-primary-foreground"
            style={{ background: "var(--gradient-primary)" }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
          </div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-xs font-semibold text-foreground">Administrator</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              Choir Portal
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
