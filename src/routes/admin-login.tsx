import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck, ArrowLeft, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import inchoirLogo from "@/assets/inchoir-logo.png.asset.json";
import choirHero from "@/assets/choir-hero.jpg";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin sign in — Choir Portal" },
      { name: "description", content: "Secure administrator access to the Choir Portal workspace." },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { isAdmin, ready, adminSignIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && isAdmin) navigate({ to: "/admin/dashboard", replace: true });
  }, [ready, isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const success = await adminSignIn(password);
      if (success) {
        navigate({ to: "/admin/dashboard" });
      } else {
        setError(true);
        setTimeout(() => setError(false), 600);
        setPassword("");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center p-4 sm:p-8"
      style={{ background: "var(--gradient-bg)" }}
    >
      <div
        className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-border/50 bg-card/80 backdrop-blur-xl lg:grid-cols-2"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        {/* LEFT — Image */}
        <section className="relative min-h-64 overflow-hidden lg:min-h-[640px]">
          <img
            src={choirHero}
            alt="Choir members in soft cathedral light"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/70 via-foreground/40 to-foreground/20" />
          <div className="relative z-10 flex h-full flex-col justify-between p-8 sm:p-10">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Workspace
            </span>
            <blockquote className="max-w-md text-primary-foreground [text-shadow:_0_2px_12px_rgb(0_0_0_/_50%)]">
              <p className="text-2xl font-semibold leading-snug sm:text-3xl">
                The instruments of leadership are quiet, steady, and faithful.
              </p>
              <footer className="mt-4 text-sm font-medium opacity-90">
                — Coro San Agustin · Administrator Console
              </footer>
            </blockquote>
          </div>
        </section>

        {/* RIGHT — Form */}
        <section className="flex flex-col justify-center bg-card p-8 sm:p-12 lg:p-14">
          <div className="flex items-center gap-3">
            <img
              src={inchoirLogo.url}
              alt="InChoir"
              className="h-10 w-auto object-contain"
            />
            <span className="rounded-md bg-foreground/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-background">
              Admin
            </span>
          </div>

          <div className="mt-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Administrator sign in
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter the admin passphrase to open the management workspace.
            </p>
          </div>

          <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-foreground/5 px-3 py-1.5 text-xs font-medium text-foreground/80">
            <Lock className="h-3.5 w-3.5" />
            Encrypted local session · Single-administrator access
          </div>

          <form className={`mt-7 space-y-4 ${error ? "animate-shake" : ""}`} onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="admin-password" className="text-sm font-semibold text-foreground">
                Admin passphrase
              </Label>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="admin-password"
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-lg pl-9"
                  autoComplete="current-password"
                  autoFocus
                  disabled={isLoading}
                />
              </div>
              {error && (
                <p className="text-xs font-medium text-destructive">
                  That passphrase didn't match. Please try again.
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-lg text-base font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
              style={{ background: "var(--gradient-primary)" }}
              disabled={isLoading}
            >
              {isLoading ? "Verifying..." : "Sign in to admin workspace"}
            </Button>
          </form>

          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to member login
          </Link>

          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            This application uses dummy data only and was developed for educational purposes in compliance with Republic Act 10173 — Data Privacy Act of 2012.
          </p>
        </section>
      </div>
    </main>
  );
}
