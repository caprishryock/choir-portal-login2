import { useState } from "react";
import { Bell, MessageCircle, Search } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth";
import { ChatDialog } from "@/components/chat/chat-dialog";

const titles: Record<string, { title: string; crumb: string }> = {
  "/dashboard": { title: "Dashboard", crumb: "Overview" },
  "/announcements": { title: "Announcements", crumb: "Communications" },
  "/calendar": { title: "Event Calendar", crumb: "Schedule" },
  "/public-events": { title: "Public Events", crumb: "Outreach" },
  "/updates": { title: "Choir Updates", crumb: "Activity" },
};

export function AppHeader() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const meta = titles[pathname] ?? { title: "Workspace", crumb: "—" };
  const { user } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);
  const today = new Date().toLocaleDateString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  const initials =
    user?.name
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "CP";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
      <SidebarTrigger className="-ml-1" />

      <div className="hidden min-w-0 flex-col leading-tight md:flex">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          Raise D' Praise Choir Community
        </span>
        <h1 className="truncate text-sm font-bold tracking-tight text-foreground">
          {meta.title}
        </h1>
      </div>

      <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
        <div className="relative hidden w-full max-w-xs md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search announcements, events…"
            className="h-9 rounded-lg border-border/60 bg-muted/50 pl-9 text-sm"
          />
        </div>

        <span className="hidden whitespace-nowrap rounded-lg border border-border/60 bg-muted/50 px-3 py-1.5 text-xs font-medium text-muted-foreground lg:inline">
          {today}
        </span>

        <button
          type="button"
          aria-label="Notifications"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-card text-muted-foreground transition-colors hover:bg-accent"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />
        </button>

        <button
          type="button"
          aria-label="Open chat"
          onClick={() => setChatOpen(true)}
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-white transition-all hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          style={{ background: "var(--chat-gradient)", boxShadow: "var(--chat-glow)" }}
        >
          <MessageCircle className="h-4 w-4" />
          <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-background bg-rose-500 px-1 text-[9px] font-bold text-white">
            3
          </span>
        </button>

        <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-card py-1.5 pl-1.5 pr-3">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold text-primary-foreground"
            style={{ background: "var(--gradient-primary)" }}
          >
            {initials}
          </div>
          <div className="hidden flex-col leading-tight sm:flex">
            <span className="text-xs font-semibold text-foreground">
              {user?.name ?? "Member"}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {user?.role === "guest" ? "Guest" : "Member"}
            </span>
          </div>
        </div>
      </div>
      <ChatDialog open={chatOpen} onOpenChange={setChatOpen} />
    </header>
  );
}
