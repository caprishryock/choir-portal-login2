import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, ArrowLeft } from "lucide-react";
import inchoirLogo from "@/assets/inchoir-logo.png.asset.json";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { isEmail, isPhMobile, normalizePhone, useAuth } from "@/lib/auth";
import { addMember, initialsOf } from "@/lib/members-store";
import { logSimulatedMessage } from "@/lib/simulation-log";
import type { Member } from "@/lib/dummy-data";
import choirHero from "@/assets/choir-hero.jpg";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create Account — Choir Portal" },
      { name: "description", content: "Join the choir — register with your email or mobile number." },
    ],
  }),
  component: RegisterPage,
});

const WELCOME_MESSAGE =
  "Welcome to InChoir! Your account has been successfully created. We're glad to have you in the choir.";

function RegisterPage() {
  const [name, setName] = useState("");
  const [voice, setVoice] = useState<Member["voice"]>("Soprano");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const value = identifier.trim();
    if (cleanName.length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!value) {
      toast.error("Enter an email or mobile number.");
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

    setSubmitting(true);
    const phone = phoneOk ? normalizePhone(value) : undefined;
    const email = emailOk ? value : "";

    const member: Member = {
      id: `m-${Date.now()}`,
      name: cleanName,
      voice,
      initials: initialsOf(cleanName),
      joined: String(new Date().getFullYear()),
      role: "Member",
      birthday: "—",
      attendanceRate: 0,
      joinDate: new Date().toISOString(),
      email: email || (phone ? `${phone}@sms.choir.ph` : ""),
    };
    addMember(member);

    // Simulate confirmation delivery
    if (phone) {
      logSimulatedMessage({
        channel: "sms",
        recipient: phone,
        body: WELCOME_MESSAGE,
      });
    } else {
      logSimulatedMessage({
        channel: "email",
        recipient: email,
        subject: "Welcome to InChoir",
        body: WELCOME_MESSAGE,
      });
    }

    toast.success(WELCOME_MESSAGE, {
      description: phone
        ? `SMS confirmation sent to ${phone}`
        : `Email confirmation sent to ${email}`,
      duration: 6000,
    });

    setUser({
      name: cleanName,
      email,
      phone,
      role: "member",
    });
    setSubmitting(false);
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
                "Sing to the Lord a new song; sing to the Lord, all the earth."
              </p>
              <footer className="mt-4 text-sm font-medium opacity-90">— Psalm 96:1</footer>
            </blockquote>
          </div>
        </section>

        <section className="flex flex-col justify-center bg-card p-8 sm:p-12 lg:p-14">
          <div className="flex items-center">
            <img src={inchoirLogo.url} alt="InChoir" className="h-10 w-auto object-contain" />
          </div>

          <div className="mt-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Members without an email can register using a Philippine mobile number.
            </p>
          </div>

          <div className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-medium text-success">
            <ShieldCheck className="h-3.5 w-3.5" />
            Educational demo · Data Privacy Act compliant
          </div>

          <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-semibold text-foreground">
                Full Name
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="Juan Dela Cruz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 rounded-lg"
                autoComplete="name"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-foreground">Voice Part</Label>
              <Select value={voice} onValueChange={(v) => setVoice(v as Member["voice"])}>
                <SelectTrigger className="h-11 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Soprano">Soprano</SelectItem>
                  <SelectItem value="Alto">Alto</SelectItem>
                  <SelectItem value="Tenor">Tenor</SelectItem>
                  <SelectItem value="Bass">Bass</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="identifier" className="text-sm font-semibold text-foreground">
                Email or Mobile Number
              </Label>
              <Input
                id="identifier"
                type="text"
                placeholder="you@choir.ph or 09XXXXXXXXX"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="h-11 rounded-lg"
                autoComplete="username"
              />
              <p className="text-[11px] text-muted-foreground">
                Provide either a valid email or a PH mobile (09XXXXXXXXX or +639XXXXXXXXX).
              </p>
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
                autoComplete="new-password"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-12 w-full rounded-lg text-base font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-lg"
              style={{ background: "var(--gradient-primary)" }}
            >
              Create New Account
            </Button>
          </form>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </section>
      </div>
    </main>
  );
}
