// Deterministic, on-device "AI" announcement template generator.
// Polished output for the demo without requiring a network call.

export type GenTone = "Warm" | "Formal" | "Inspirational" | "Concise";
export type GenCategory =
  | "Rehearsal"
  | "Service"
  | "Concert"
  | "Ministry"
  | "Competition"
  | "Notice";

export type GeneratedAnnouncement = {
  title: string;
  body: string;
  suggested: { date?: string; time?: string; location?: string };
  closing: string;
};

const openings: Record<GenTone, string[]> = {
  Warm: [
    "Dear Coro family,",
    "Hello, beloved choir,",
    "Greetings, dear singers,",
  ],
  Formal: [
    "To all members of Coro San Agustin,",
    "Dear choir members,",
    "Attention, choir community:",
  ],
  Inspirational: [
    "What a joy it is to make music together —",
    "With grateful hearts, we share this update:",
    "Our song carries on, and with it this note:",
  ],
  Concise: ["Quick update:", "Heads up, team:", "Note for the week:"],
};

const closings: Record<GenTone, string[]> = {
  Warm: [
    "Sing with joy and meet us there. 🎶",
    "Looking forward to making music with you.",
    "Salamat and see you soon!",
  ],
  Formal: [
    "Thank you for your prompt attention.",
    "Your cooperation is sincerely appreciated.",
    "Please confirm your attendance with your section lead.",
  ],
  Inspirational: [
    "Let every voice be lifted with purpose. 🎶",
    "May our song be a quiet light this week.",
    "Onward, together — one breath, one chorus.",
  ],
  Concise: [
    "Please plan accordingly.",
    "RSVP by reply.",
    "Reach out if anything is unclear.",
  ],
};

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function smartTitle(prompt: string, category: GenCategory): string {
  const cleaned = prompt.trim().replace(/\s+/g, " ");
  if (!cleaned) return `${category} update — Coro San Agustin`;
  const words = cleaned.split(" ").slice(0, 9).join(" ");
  const cased = words
    .toLowerCase()
    .replace(/\b(\w)/g, (m) => m.toUpperCase())
    .replace(/\b(And|Or|For|At|In|On|Of|The|A|To)\b/g, (m) => m.toLowerCase());
  return cased.charAt(0).toUpperCase() + cased.slice(1);
}

function extractWhen(prompt: string) {
  const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const day = days.find((d) => new RegExp(`\\b${d}\\b`, "i").test(prompt));
  const timeMatch = prompt.match(/\b(\d{1,2})(:\d{2})?\s?(AM|PM|am|pm)\b/);
  const time = timeMatch ? timeMatch[0].toUpperCase() : undefined;
  return { date: day, time };
}

function extractWhere(prompt: string) {
  const m = prompt.match(/\bat\s+([A-Z][\w\s&.'-]{2,40})/);
  if (m) return m[1].trim();
  if (/loft/i.test(prompt)) return "San Agustin Choir Loft";
  if (/hall\s*[ab]/i.test(prompt)) return prompt.match(/hall\s*[ab]/i)![0];
  if (/church/i.test(prompt)) return "San Agustin Church";
  return undefined;
}

const categoryFlavor: Record<GenCategory, string> = {
  Rehearsal: "Please bring your folders, water, and a marked score from last week.",
  Service: "Please arrive 30 minutes before call time for warm-ups and a brief blocking.",
  Concert: "Concert blacks, polished shoes, and full ensemble call apply.",
  Ministry: "We'll gather as a small ensemble — light repertoire, light hearts.",
  Competition: "Bring competition folders and your travel call sheet. Treat this as a full run.",
  Notice: "Read through carefully and reach out to your section lead with questions.",
};

export function generateAnnouncement(
  prompt: string,
  tone: GenTone,
  category: GenCategory,
): GeneratedAnnouncement {
  const seed = prompt.length + tone.length + category.length;
  const opening = pick(openings[tone], seed);
  const closing = pick(closings[tone], seed + 3);
  const when = extractWhen(prompt);
  const where = extractWhere(prompt);

  const detailLine = [
    when.date ? `📅 ${when.date}` : null,
    when.time ? `⏰ ${when.time}` : null,
    where ? `📍 ${where}` : null,
  ]
    .filter(Boolean)
    .join("   ·   ");

  const summary = prompt.trim()
    ? prompt.trim().replace(/^./, (c) => c.toUpperCase()).replace(/[.!?]?$/, ".")
    : `A scheduled ${category.toLowerCase()} for Coro San Agustin.`;

  const body = [
    opening,
    "",
    summary,
    "",
    detailLine ? `**Details**\n${detailLine}` : null,
    "",
    categoryFlavor[category],
  ]
    .filter((p) => p !== null)
    .join("\n");

  return {
    title: smartTitle(prompt, category),
    body,
    suggested: { date: when.date, time: when.time, location: where },
    closing,
  };
}
