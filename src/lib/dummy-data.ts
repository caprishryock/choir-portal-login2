// Dummy data for Choir Portal — Coro San Agustin (educational demo).

export type AnnouncementCategory =
  | "Rehearsal"
  | "Service"
  | "Concert"
  | "Ministry"
  | "Competition"
  | "Notice";

export type Announcement = {
  id: string;
  title: string;
  category: AnnouncementCategory;
  date: string; // ISO
  description: string;
  priority: "low" | "normal" | "high";
  pinned?: boolean;
  thumbnail?: string;
  image?: string;
  author: string;
};

export const announcementCategoryImages: Record<AnnouncementCategory, string> = {
  Rehearsal:
    "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&q=80&auto=format&fit=crop",
  Service:
    "https://images.unsplash.com/photo-1438032005730-c779502df39b?w=600&q=80&auto=format&fit=crop",
  Concert:
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80&auto=format&fit=crop",
  Ministry:
    "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=600&q=80&auto=format&fit=crop",
  Competition:
    "https://images.unsplash.com/photo-1501612780327-45045538702b?w=600&q=80&auto=format&fit=crop",
  Notice:
    "https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=80&auto=format&fit=crop",
};

export type EventType =
  | "practice"
  | "service"
  | "concert"
  | "competition"
  | "workshop"
  | "birthday"
  | "ministry";

export type ChoirEvent = {
  id: string;
  title: string;
  type: EventType;
  start: string; // ISO
  durationMin: number;
  location: string;
  section: string;
  organizer: string;
  description: string;
  attendance?: "Required" | "Optional" | "Public";
  image?: string;
};

export type Member = {
  id: string;
  name: string;
  voice: "Soprano" | "Alto" | "Tenor" | "Bass";
  initials: string;
  joined: string;
  role: "Section Lead" | "Conductor" | "Member" | "Accompanist" | "Manager";
  birthday: string; // MMM DD
  attendanceRate: number; // 0-100
  joinDate: string; // ISO
  email: string;
};

export type AdminActivity = {
  id: string;
  who: string;
  action: string;
  target: string;
  timestamp: string;
};

export type Reply = {
  id: string;
  author: string;
  initials: string;
  timestamp: string;
  body: string;
};

export type Update = {
  id: string;
  author: string;
  initials: string;
  timestamp: string;
  body: string;
  reactions: number;
  userLiked?: boolean;
  replies?: Reply[];
};

export type Birthday = { name: string; date: string; voice: string };

// Helpers — anchor dates relative to "today" so demo always feels current.
const today = new Date();
const d = (dayOffset: number, h = 19, m = 0) => {
  const t = new Date(today);
  t.setDate(t.getDate() + dayOffset);
  t.setHours(h, m, 0, 0);
  return t.toISOString();
};

export const announcements: Announcement[] = [
  {
    id: "a1",
    title: "Easter Vigil Concert — Final Rehearsal Schedule",
    category: "Concert",
    date: d(2, 18, 0),
    description:
      "The full ensemble call is moved to 6:00 PM at the San Agustin Church choir loft. Bring black folders and water.",
    priority: "high",
    pinned: true,
    author: "Maestra Lourdes Reyes",
    image:
      "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "a2",
    title: "Voice sectional — Sopranos & Altos",
    category: "Rehearsal",
    date: d(1, 19, 0),
    description:
      "Focus on the Mozart 'Laudate Dominum' descant. Bring marked scores from last week.",
    priority: "normal",
    pinned: true,
    author: "Section Lead — Anna Villaluz",
    image:
      "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "a3",
    title: "Sunday 8:00 AM Mass — Processional Update",
    category: "Service",
    date: d(3, 8, 0),
    description:
      "Processional hymn changed to 'All Creatures of Our God and King.' Verses 1, 3, and 5 only.",
    priority: "normal",
    author: "Liturgist — Fr. Daniel Soriano",
    image:
      "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "a4",
    title: "ChoralFest Manila 2026 — Roster confirmed",
    category: "Competition",
    date: d(5, 10, 0),
    description:
      "We're competing in the Sacred Music division on March 14. Travel call sheet posted in the lounge.",
    priority: "high",
    author: "Choir Manager — Paolo Cruz",
    image:
      "https://images.unsplash.com/photo-1501612780327-45045538702b?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "a5",
    title: "Outreach: Hospital ministry visit",
    category: "Ministry",
    date: d(6, 14, 0),
    description:
      "Small ensemble visiting San Juan de Dios pediatric ward. Sign-up sheet in #ministry channel.",
    priority: "normal",
    author: "Outreach Coordinator — Mika Tan",
    image:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "a6",
    title: "New folders & robes distribution",
    category: "Notice",
    date: d(8, 17, 0),
    description:
      "Please collect your assigned folder and robe from the vestry between 5–7 PM this Friday.",
    priority: "low",
    author: "Logistics — Jun Aquino",
    image:
      "https://images.unsplash.com/photo-1495020689067-958852a7765e?w=600&q=80&auto=format&fit=crop",
  },
  {
    id: "a7",
    title: "Tuesday rehearsal — venue change",
    category: "Rehearsal",
    date: d(4, 19, 0),
    description:
      "Tuesday's rehearsal moves to Hall B (Hall A is reserved for the parish assembly).",
    priority: "normal",
    author: "Maestra Lourdes Reyes",
    image:
      "https://images.unsplash.com/photo-1519683109079-d5f539e1542f?w=600&q=80&auto=format&fit=crop",
  },
];

export const events: ChoirEvent[] = [
  {
    id: "e1",
    title: "Full Ensemble Rehearsal",
    type: "practice",
    start: d(1, 19, 0),
    durationMin: 120,
    location: "San Agustin Choir Loft",
    section: "All voices",
    organizer: "Maestra Lourdes Reyes",
    description: "Run-through of the Easter Vigil program, top to bottom.",
    attendance: "Required",
  },
  {
    id: "e2",
    title: "Sopranos & Altos Sectional",
    type: "practice",
    start: d(2, 18, 30),
    durationMin: 90,
    location: "Hall B",
    section: "Sopranos / Altos",
    organizer: "Anna Villaluz",
    description: "Mozart 'Laudate Dominum' descant work.",
    attendance: "Required",
  },
  {
    id: "e3",
    title: "Sunday Mass — 8:00 AM",
    type: "service",
    start: d(3, 8, 0),
    durationMin: 75,
    location: "San Agustin Church",
    section: "All voices",
    organizer: "Fr. Daniel Soriano",
    description: "Standard Sunday liturgy with updated processional.",
    attendance: "Required",
  },
  {
    id: "e4",
    title: "Easter Vigil Concert",
    type: "concert",
    start: d(7, 19, 30),
    durationMin: 90,
    location: "San Agustin Church",
    section: "All voices",
    organizer: "Coro San Agustin",
    description: "Annual sacred music concert, open to the public.",
    attendance: "Public",
  },
  {
    id: "e5",
    title: "ChoralFest Manila 2026",
    type: "competition",
    start: d(12, 10, 0),
    durationMin: 240,
    location: "CCP Little Theater",
    section: "Competition roster",
    organizer: "Paolo Cruz",
    description: "Sacred Music division. Call time 7:30 AM.",
    attendance: "Required",
  },
  {
    id: "e6",
    title: "Vocal Technique Workshop",
    type: "workshop",
    start: d(9, 14, 0),
    durationMin: 180,
    location: "Hall A",
    section: "All voices",
    organizer: "Guest — Prof. Elena Marquez",
    description: "Breath support and head-voice resonance masterclass.",
    attendance: "Optional",
  },
  {
    id: "e7",
    title: "Hospital Ministry Visit",
    type: "ministry",
    start: d(6, 14, 0),
    durationMin: 120,
    location: "San Juan de Dios Hospital",
    section: "Small ensemble",
    organizer: "Mika Tan",
    description: "Pediatric ward visit with lullabies and hymns.",
    attendance: "Optional",
  },
  {
    id: "e8",
    title: "Birthday — Anna Villaluz",
    type: "birthday",
    start: d(4, 0, 0),
    durationMin: 0,
    location: "—",
    section: "Soprano section lead",
    organizer: "Coro family",
    description: "Greet Anna in the lounge after rehearsal!",
  },
  {
    id: "e9",
    title: "Tuesday Rehearsal",
    type: "practice",
    start: d(4, 19, 0),
    durationMin: 120,
    location: "Hall B",
    section: "All voices",
    organizer: "Maestra Lourdes Reyes",
    description: "Mid-week ensemble rehearsal.",
    attendance: "Required",
  },
  {
    id: "e10",
    title: "Thursday Rehearsal",
    type: "practice",
    start: d(6, 19, 0),
    durationMin: 120,
    location: "San Agustin Choir Loft",
    section: "All voices",
    organizer: "Maestra Lourdes Reyes",
    description: "Polish concert repertoire.",
    attendance: "Required",
  },
];

export const members: Member[] = [
  { id: "m1", name: "Anna Villaluz", voice: "Soprano", initials: "AV", joined: "2019", role: "Section Lead", birthday: "Mar 14", attendanceRate: 96, joinDate: "2019-06-01", email: "anna.v@choir.ph" },
  { id: "m2", name: "Paolo Cruz", voice: "Bass", initials: "PC", joined: "2017", role: "Manager", birthday: "Aug 02", attendanceRate: 92, joinDate: "2017-02-12", email: "paolo.c@choir.ph" },
  { id: "m3", name: "Mika Tan", voice: "Alto", initials: "MT", joined: "2021", role: "Section Lead", birthday: "Nov 21", attendanceRate: 88, joinDate: "2021-09-04", email: "mika.t@choir.ph" },
  { id: "m4", name: "Jun Aquino", voice: "Tenor", initials: "JA", joined: "2016", role: "Section Lead", birthday: "Jan 18", attendanceRate: 90, joinDate: "2016-01-20", email: "jun.a@choir.ph" },
  { id: "m5", name: "Lourdes Reyes", voice: "Soprano", initials: "LR", joined: "2008", role: "Conductor", birthday: "May 30", attendanceRate: 99, joinDate: "2008-03-15", email: "lourdes.r@choir.ph" },
  { id: "m6", name: "Carmela Ong", voice: "Alto", initials: "CO", joined: "2026", role: "Member", birthday: "Jul 09", attendanceRate: 82, joinDate: "2026-01-08", email: "carmela.o@choir.ph" },
  { id: "m7", name: "Marco Diaz", voice: "Tenor", initials: "MD", joined: "2020", role: "Member", birthday: "Apr 11", attendanceRate: 78, joinDate: "2020-08-22", email: "marco.d@choir.ph" },
  { id: "m8", name: "Sofia Lim", voice: "Alto", initials: "SL", joined: "2022", role: "Member", birthday: "Oct 03", attendanceRate: 85, joinDate: "2022-05-14", email: "sofia.l@choir.ph" },
  { id: "m9", name: "Rafael Santos", voice: "Bass", initials: "RS", joined: "2018", role: "Member", birthday: "Feb 27", attendanceRate: 91, joinDate: "2018-11-02", email: "rafael.s@choir.ph" },
  { id: "m10", name: "Bianca Morales", voice: "Soprano", initials: "BM", joined: "2023", role: "Member", birthday: "Sep 16", attendanceRate: 87, joinDate: "2023-02-19", email: "bianca.m@choir.ph" },
  { id: "m11", name: "Diego Ramos", voice: "Tenor", initials: "DR", joined: "2021", role: "Member", birthday: "Dec 05", attendanceRate: 80, joinDate: "2021-04-30", email: "diego.r@choir.ph" },
  { id: "m12", name: "Isabel Garcia", voice: "Soprano", initials: "IG", joined: "2019", role: "Member", birthday: "Jun 22", attendanceRate: 94, joinDate: "2019-10-08", email: "isabel.g@choir.ph" },
  { id: "m13", name: "Hector Mendoza", voice: "Bass", initials: "HM", joined: "2015", role: "Accompanist", birthday: "Aug 24", attendanceRate: 97, joinDate: "2015-07-11", email: "hector.m@choir.ph" },
  { id: "m14", name: "Patricia Velasco", voice: "Alto", initials: "PV", joined: "2024", role: "Member", birthday: "Mar 03", attendanceRate: 75, joinDate: "2024-08-20", email: "patricia.v@choir.ph" },
];

export const adminActivity: AdminActivity[] = [
  { id: "act1", who: "Administrator", action: "Published announcement", target: "Easter Vigil rehearsal schedule", timestamp: d(0, 8, 30) },
  { id: "act2", who: "Administrator", action: "Marked attendance", target: "Thursday Rehearsal", timestamp: d(-1, 21, 0) },
  { id: "act3", who: "Administrator", action: "Added member", target: "Carmela Ong (Alto)", timestamp: d(-2, 14, 15) },
  { id: "act4", who: "Administrator", action: "Updated event", target: "ChoralFest Manila 2026", timestamp: d(-3, 10, 0) },
  { id: "act5", who: "Administrator", action: "Generated announcement", target: "Hospital ministry visit", timestamp: d(-4, 16, 40) },
];

export const updates: Update[] = [
  {
    id: "u1",
    author: "Maestra Lourdes Reyes",
    initials: "LR",
    timestamp: d(0, 9, 30),
    body: "Welcome our newest alto, Carmela Ong! She joins us from the UP Concert Chorus.",
    reactions: 24,
    userLiked: false,
    replies: [],
  },
  {
    id: "u2",
    author: "Paolo Cruz",
    initials: "PC",
    timestamp: d(-1, 21, 15),
    body: "Added 'O Magnum Mysterium' (Lauridsen) to the rotation. Scores in the shared folder.",
    reactions: 12,
    userLiked: false,
    replies: [],
  },
  {
    id: "u3",
    author: "Anna Villaluz",
    initials: "AV",
    timestamp: d(-2, 18, 0),
    body: "Sopranos hit a clean high B-flat tonight. Proud of this section. 🎶",
    reactions: 31,
    userLiked: false,
    replies: [],
  },
  {
    id: "u4",
    author: "Mika Tan",
    initials: "MT",
    timestamp: d(-3, 12, 0),
    body: "Hospital ministry sign-ups are open — we have 6 slots left for next week.",
    reactions: 9,
    userLiked: false,
    replies: [],
  },
];

export const birthdays: Birthday[] = [
  { name: "Anna Villaluz", date: d(4, 0, 0), voice: "Soprano" },
  { name: "Marco Diaz", date: d(11, 0, 0), voice: "Tenor" },
  { name: "Sofia Lim", date: d(18, 0, 0), voice: "Alto" },
];

export const eventTypeMeta: Record<
  EventType,
  { label: string; dot: string; chip: string }
> = {
  practice: {
    label: "Rehearsal",
    dot: "bg-[oklch(0.56_0.22_275)]",
    chip: "bg-[oklch(0.95_0.04_275)] text-[oklch(0.38_0.18_275)]",
  },
  service: {
    label: "Service",
    dot: "bg-[oklch(0.62_0.15_155)]",
    chip: "bg-[oklch(0.95_0.05_155)] text-[oklch(0.38_0.14_155)]",
  },
  concert: {
    label: "Concert",
    dot: "bg-[oklch(0.58_0.22_310)]",
    chip: "bg-[oklch(0.96_0.04_310)] text-[oklch(0.40_0.18_310)]",
  },
  competition: {
    label: "Competition",
    dot: "bg-[oklch(0.70_0.16_70)]",
    chip: "bg-[oklch(0.96_0.05_70)] text-[oklch(0.42_0.14_70)]",
  },
  workshop: {
    label: "Workshop",
    dot: "bg-[oklch(0.65_0.14_230)]",
    chip: "bg-[oklch(0.95_0.04_230)] text-[oklch(0.38_0.14_230)]",
  },
  birthday: {
    label: "Birthday",
    dot: "bg-[oklch(0.72_0.15_350)]",
    chip: "bg-[oklch(0.96_0.04_350)] text-[oklch(0.45_0.15_350)]",
  },
  ministry: {
    label: "Ministry",
    dot: "bg-[oklch(0.65_0.13_200)]",
    chip: "bg-[oklch(0.95_0.04_200)] text-[oklch(0.38_0.13_200)]",
  },
};
