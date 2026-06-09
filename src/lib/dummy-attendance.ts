import { members } from "./dummy-data";

export type AttendanceStatus = "Present" | "Made Up" | "Absent";

export type AttendanceRecord = {
  memberId: string;
  rehearsalId: string;
  date: string; // ISO
  status: AttendanceStatus;
};

// Seeded pseudo-random for stable demo numbers.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function generateAttendance(weeks = 12): AttendanceRecord[] {
  const rng = seeded(7);
  const records: AttendanceRecord[] = [];
  const now = new Date();
  for (let w = 0; w < weeks; w++) {
    const d = new Date(now);
    d.setDate(d.getDate() - w * 7);
    const rehearsalId = `reh-${d.toISOString().slice(0, 10)}`;
    for (const m of members) {
      const r = rng();
      let status: AttendanceStatus = "Present";
      if (r < 0.05) status = "Absent";
      else if (r < 0.15) status = "Made Up";
      records.push({
        memberId: m.id,
        rehearsalId,
        date: d.toISOString(),
        status,
      });
    }
  }
  return records;
}

export function attendanceByWeek(records: AttendanceRecord[]) {
  const map = new Map<string, { date: string; present: number; total: number }>();
  for (const r of records) {
    const wk = r.date.slice(0, 10);
    const e = map.get(wk) ?? { date: wk, present: 0, total: 0 };
    e.total += 1;
    if (r.status === "Present" || r.status === "Made Up") e.present += 1;
    map.set(wk, e);
  }
  return Array.from(map.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) => ({
      week: new Date(e.date).toLocaleDateString("en-PH", { month: "short", day: "numeric" }),
      percent: Math.round((e.present / e.total) * 100),
    }));
}

export function statusDistribution(records: AttendanceRecord[]) {
  const counts: Record<AttendanceStatus, number> = { Present: 0, "Made Up": 0, Absent: 0 };
  for (const r of records) counts[r.status] += 1;
  return [
    { name: "Present", value: counts.Present, color: "oklch(0.62 0.15 155)" },
    { name: "Made Up", value: counts["Made Up"], color: "oklch(0.72 0.17 75)" },
    { name: "Absent", value: counts.Absent, color: "oklch(0.65 0.20 25)" },
  ];
}

export function attendanceByVoice(records: AttendanceRecord[]) {
  const voiceMap = new Map(members.map((m) => [m.id, m.voice]));
  const counts: Record<string, { voice: string; present: number; total: number }> = {};
  for (const r of records) {
    const v = voiceMap.get(r.memberId) ?? "Soprano";
    const e = counts[v] ?? { voice: v, present: 0, total: 0 };
    e.total += 1;
    if (r.status === "Present" || r.status === "Made Up") e.present += 1;
    counts[v] = e;
  }
  return Object.values(counts).map((c) => ({
    voice: c.voice,
    rate: Math.round((c.present / c.total) * 100),
  }));
}

export function memberAttendanceRate(records: AttendanceRecord[], memberId: string) {
  const mine = records.filter((r) => r.memberId === memberId);
  if (!mine.length) return 0;
  const present = mine.filter((r) => r.status === "Present" || r.status === "Made Up").length;
  return Math.round((present / mine.length) * 100);
}
