import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, Copy, RefreshCw, Wand2, BookmarkPlus, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { generateAnnouncement, type GenTone, type GenCategory, type GeneratedAnnouncement } from "@/lib/ai-template";
import { announcements as seed, type Announcement } from "@/lib/dummy-data";
import { useLocalState } from "@/lib/admin-store";

type AnnouncementRow = Announcement & { published: boolean };

export const Route = createFileRoute("/admin/ai-generator")({
  head: () => ({
    meta: [
      { title: "AI Announcement Generator — Choir Portal Admin" },
      { name: "description", content: "Generate polished choir announcements with AI assistance." },
    ],
  }),
  component: AiGenerator,
});

const tones: GenTone[] = ["Warm", "Formal", "Inspirational", "Concise"];
const categories: GenCategory[] = ["Rehearsal", "Service", "Concert", "Ministry", "Competition", "Notice"];

function AiGenerator() {
  const navigate = useNavigate();
  const [, setItems] = useLocalState<AnnouncementRow[]>(
    "choir-admin-announcements",
    seed.map((a) => ({ ...a, published: true })),
  );
  const [prompt, setPrompt] = useState("Create a reminder for the Saturday Easter Vigil rehearsal at 6 PM at the San Agustin Choir Loft.");
  const [tone, setTone] = useState<GenTone>("Warm");
  const [category, setCategory] = useState<GenCategory>("Rehearsal");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedAnnouncement | null>(null);

  const buildAnnouncement = (published: boolean): AnnouncementRow | null => {
    if (!result) return null;
    const { date, time } = result.suggested;
    let when = new Date();
    if (date) {
      const dayMap: Record<string, number> = {
        Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6,
      };
      const target = dayMap[date];
      if (target !== undefined) {
        const diff = (target - when.getDay() + 7) % 7 || 7;
        when.setDate(when.getDate() + diff);
      }
    }
    if (time) {
      const m = time.match(/(\d{1,2})(?::(\d{2}))?\s?(AM|PM)/i);
      if (m) {
        let h = parseInt(m[1], 10);
        const min = m[2] ? parseInt(m[2], 10) : 0;
        if (/pm/i.test(m[3]) && h < 12) h += 12;
        if (/am/i.test(m[3]) && h === 12) h = 0;
        when.setHours(h, min, 0, 0);
      }
    }
    return {
      id: `a-${Date.now()}`,
      title: result.title,
      category: category as Announcement["category"],
      date: when.toISOString(),
      description: `${result.body}\n\n${result.closing}`,
      priority: "normal",
      author: "Administrator (AI-assisted)",
      pinned: false,
      published,
    };
  };

  const post = (published: boolean) => {
    const row = buildAnnouncement(published);
    if (!row) {
      toast.error("Generate an announcement first.");
      return;
    }
    setItems((prev) => [row, ...prev]);
    toast.success(published ? "Posted to announcements." : "Saved as draft.");
    if (published) navigate({ to: "/admin/announcements" });
  };

  const generate = () => {
    if (!prompt.trim()) {
      toast.error("Describe what you'd like to announce.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setResult(generateAnnouncement(prompt, tone, category));
      setLoading(false);
    }, 700);
  };

  const copy = async () => {
    if (!result) return;
    const text = `${result.title}\n\n${result.body}\n\n${result.closing}`;
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard.");
  };

  const examples = [
    "Reminder: Sunday 8 AM mass — processional changed to All Creatures of Our God",
    "Invite altos and sopranos to Tuesday sectional at 7 PM in Hall B",
    "Announce the ChoralFest Manila call time on March 14 at CCP",
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          AI Studio · Powered by Choir Portal
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
          AI Announcement Generator
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Describe what you want to communicate and we'll draft a polished, ministry-friendly announcement.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Prompt */}
        <div
          className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="space-y-2">
            <Label className="text-sm font-semibold">What would you like to announce?</Label>
            <Textarea
              rows={6}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Create reminder for Saturday rehearsal at 6 PM at the choir loft."
              className="resize-none rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tone
              </Label>
              <Select value={tone} onValueChange={(v) => setTone(v as GenTone)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {tones.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Category
              </Label>
              <Select value={category} onValueChange={(v) => setCategory(v as GenCategory)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={generate}
            disabled={loading}
            className="h-11 gap-2 text-sm font-semibold text-primary-foreground"
            style={{ background: "var(--gradient-primary)" }}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            {loading ? "Composing…" : "Generate announcement"}
          </Button>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Try these prompts
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setPrompt(ex)}
                  className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  "{ex}"
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Output */}
        <div
          className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Generated draft
            </p>
            {result && (
              <div className="flex gap-1.5">
                <Button size="sm" variant="outline" onClick={copy} className="h-7 gap-1 text-xs">
                  <Copy className="h-3 w-3" /> Copy
                </Button>
                <Button size="sm" variant="outline" onClick={generate} className="h-7 gap-1 text-xs">
                  <RefreshCw className="h-3 w-3" /> Regenerate
                </Button>
                <Button size="sm" variant="outline" onClick={() => post(false)} className="h-7 gap-1 text-xs">
                  <BookmarkPlus className="h-3 w-3" /> Save draft
                </Button>
                <Button
                  size="sm"
                  onClick={() => post(true)}
                  className="h-7 gap-1 text-xs text-primary-foreground"
                  style={{ background: "var(--gradient-primary)" }}
                >
                  <Send className="h-3 w-3" /> Post now
                </Button>
              </div>
            )}
          </div>

          {loading && !result && (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin" />
              <p className="text-sm font-medium">Composing your announcement…</p>
            </div>
          )}

          {!loading && !result && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 py-16 text-center">
              <Sparkles className="h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm font-medium text-muted-foreground">
                Your generated announcement will appear here.
              </p>
              <p className="max-w-xs text-xs text-muted-foreground/80">
                Tell the AI what to announce. It will format a clean, warm, ministry-ready post.
              </p>
            </div>
          )}

          {result && (
            <article className="rounded-xl border border-border/60 bg-muted/30 p-5">
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                {category} · {tone}
              </span>
              <h2 className="mt-3 text-xl font-bold tracking-tight text-foreground">
                {result.title}
              </h2>
              <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground/90">
                {result.body}
              </pre>
              {(result.suggested.date || result.suggested.time || result.suggested.location) && (
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-border/60 bg-card p-3 text-xs">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Date</p>
                    <p className="mt-0.5 font-medium text-foreground">{result.suggested.date ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Time</p>
                    <p className="mt-0.5 font-medium text-foreground">{result.suggested.time ?? "—"}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Place</p>
                    <p className="mt-0.5 font-medium text-foreground">{result.suggested.location ?? "—"}</p>
                  </div>
                </div>
              )}
              <p className="mt-4 border-t border-border/60 pt-3 text-sm italic text-muted-foreground">
                {result.closing}
              </p>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
