import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import inchoirLogo from "@/assets/inchoir-logo.png.asset.json";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, isEmail, isPhMobile, normalizePhone } from "@/lib/auth";
import choirHero from "@/assets/choir-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in — Choir Portal" },
      { name: "description", content: "Sign in to access your Choir Portal workspace." },
      { property: "og:title", content: "Sign in — Choir Portal" },
      { property: "og:description", content: "Sign in to access your Choir Portal workspace." },
    ],
  }),
  component: SignInPage,
});

function SignInPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const { user, ready, signIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && user) navigate({ to: "/dashboard", replace: true });
  }, [ready, user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = identifier.trim();
    if (!value) {
      toast.error("Enter your email or mobile number.");
      return;
    }
    const emailOk = isEmail(value);
    const phoneOk = isPhMobile(value);
    if (!emailOk && !phoneOk) {
      toast.error("Use a valid email or PH mobile (09XXXXXXXXX or +639XXXXXXXXX).");
      return;
    }
    if (password.length < 4) {
      toast.error("Password must be at least 4 characters.");
      return;
    }
    signIn(phoneOk ? normalizePhone(value) : value);
    navigate({ to: "/dashboard" });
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
        {/* LEFT — Image panel */}
        <section className="relative min-h-64 overflow-hidden lg:min-h-[640px]">
          <img
            src={choirHero}
            alt="Choir members singing joyfully in a sunlit cathedral"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-foreground/40 via-foreground/10 to-transparent" />
          <div className="relative z-10 p-8 sm:p-10">
            <blockquote className="max-w-sm text-primary-foreground [text-shadow:_0_2px_12px_rgb(0_0_0_/_40%)]">
              <p className="text-xl font-medium leading-snug sm:text-2xl">
                "I will sing to the Lord as long as I live; I will sing praise to my God while I have my being."
              </p>
              <footer className="mt-4 text-sm font-medium opacity-90">— Psalm 104:33</footer>
            </blockquote>
          </div>
        </section>

        {/* RIGHT — Auth panel */}
        <section className="flex flex-col justify-center bg-card p-8 sm:p-12 lg:p-14">
          {/* Brand */}
          <div className="flex items-center">
            <img src={inchoirLogo.url} alt="InChoir" className="h-10 w-auto object-contain" />
          </div>

          {/* Heading */}
          <div className="mt-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign in to access your choir workspace.
            </p>
          </div>

          {/* Secure indicator */}
          <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-medium text-success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Secure workspace · Protected access
          </div>

          {/* Form */}
          <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-sm font-semibold text-foreground">
                Email or Mobile Number
              </Label>
              <Input
                id="identifier"
                type="text"
                inputMode="email"
                placeholder="you@choir.ph or 09XXXXXXXXX"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="h-11 rounded-lg"
                autoComplete="username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-lg"
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              className="h-12 w-full rounded-lg text-base font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
              style={{ background: "var(--gradient-primary)" }}
            >
              Sign In
            </Button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            asChild
            className="h-12 w-full rounded-lg text-base font-medium"
          >
            <Link to="/register">Create New Account</Link>
          </Button>

          <Link
            to="/admin-login"
            className="mt-5 text-center text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            Switch to Admin Login
          </Link>

          {/* Footer */}
          <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
            This application uses dummy data only and was developed for educational purposes in compliance with Republic Act 10173 — Data Privacy Act of 2012.
          </p>
        </section>
      </div>
    </main>
  );
}
