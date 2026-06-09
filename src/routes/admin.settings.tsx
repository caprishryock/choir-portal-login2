import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Save, LogOut, ShieldCheck, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Choir Portal Admin" },
      { name: "description", content: "Workspace, notifications, and admin preferences." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { adminSignOut } = useAuth();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState({
    name: "Coro San Agustin",
    tagline: "A premium choir productivity workspace.",
    location: "Manila, Philippines",
  });
  const [notifications, setNotifications] = useState({
    announcements: true,
    rehearsalReminders: true,
    weeklyDigest: false,
    birthdays: true,
  });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });

  const saveWorkspace = () => toast.success("Workspace settings saved (demo).");
  const saveNotifications = () => toast.success("Notification preferences saved (demo).");
  const savePassword = () => {
    if (!pw.current || !pw.next) {
      toast.error("Please fill in the password fields.");
      return;
    }
    toast.success("Password update is disabled in this demo build.");
    setPw({ current: "", next: "", confirm: "" });
  };

  const sectionCard = "rounded-2xl border border-border/60 bg-card p-6";
  const sectionStyle = { boxShadow: "var(--shadow-card)" } as const;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Workspace identity, notifications, and admin session controls.
        </p>
      </header>

      {/* Workspace */}
      <section className={sectionCard} style={sectionStyle}>
        <h2 className="text-base font-bold tracking-tight text-foreground">Workspace profile</h2>
        <p className="text-xs text-muted-foreground">Shown across the member workspace.</p>
        <div className="mt-5 grid gap-4">
          <div className="space-y-2">
            <Label>Choir name</Label>
            <Input
              value={workspace.name}
              onChange={(e) => setWorkspace({ ...workspace, name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Tagline</Label>
            <Textarea
              rows={2}
              value={workspace.tagline}
              onChange={(e) => setWorkspace({ ...workspace, tagline: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Location</Label>
            <Input
              value={workspace.location}
              onChange={(e) => setWorkspace({ ...workspace, location: e.target.value })}
            />
          </div>
          <div>
            <Button onClick={saveWorkspace} className="gap-1.5" style={{ background: "var(--gradient-primary)" }}>
              <Save className="h-4 w-4" /> Save workspace
            </Button>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section className={sectionCard} style={sectionStyle}>
        <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
          <Bell className="h-4 w-4 text-primary" />
          Notifications
        </h2>
        <p className="text-xs text-muted-foreground">Choose what triggers in-app alerts.</p>
        <div className="mt-5 space-y-3">
          {(
            [
              ["announcements", "New announcements"],
              ["rehearsalReminders", "Rehearsal reminders"],
              ["weeklyDigest", "Weekly digest email"],
              ["birthdays", "Birthday alerts"],
            ] as const
          ).map(([key, label]) => (
            <div
              key={key}
              className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3"
            >
              <span className="text-sm font-medium text-foreground">{label}</span>
              <Switch
                checked={notifications[key]}
                onCheckedChange={(v) => setNotifications({ ...notifications, [key]: v })}
              />
            </div>
          ))}
          <div>
            <Button onClick={saveNotifications} variant="outline" className="gap-1.5">
              <Save className="h-4 w-4" /> Save preferences
            </Button>
          </div>
        </div>
      </section>

      {/* Password */}
      <section className={sectionCard} style={sectionStyle}>
        <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Admin passphrase
        </h2>
        <p className="text-xs text-muted-foreground">
          Demo only — the static admin password is fixed for this educational build.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="space-y-2">
            <Label>Current</Label>
            <Input
              type="password"
              value={pw.current}
              onChange={(e) => setPw({ ...pw, current: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>New</Label>
            <Input
              type="password"
              value={pw.next}
              onChange={(e) => setPw({ ...pw, next: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Confirm</Label>
            <Input
              type="password"
              value={pw.confirm}
              onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
            />
          </div>
        </div>
        <div className="mt-4">
          <Button onClick={savePassword} variant="outline" className="gap-1.5">
            <Save className="h-4 w-4" /> Update passphrase
          </Button>
        </div>
      </section>

      {/* Privacy */}
      <section className={sectionCard} style={sectionStyle}>
        <h2 className="text-base font-bold tracking-tight text-foreground">Data privacy</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          This application uses dummy data only and was developed for educational purposes in
          compliance with Republic Act 10173 — Data Privacy Act of 2012. No personal information
          is collected, stored on a server, or shared with third parties.
        </p>
      </section>

      {/* Session */}
      <section className={sectionCard} style={sectionStyle}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold tracking-tight text-foreground">Admin session</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Sign out of the administrator console on this device.
            </p>
          </div>
          <Button
            variant="outline"
            className="gap-1.5 text-destructive"
            onClick={() => {
              adminSignOut();
              navigate({ to: "/admin-login", replace: true });
            }}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </section>
    </div>
  );
}
