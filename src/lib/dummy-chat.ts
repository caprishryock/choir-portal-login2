export type ChatMessage = {
  id: string;
  authorId: string; // "me" for current user
  authorName?: string;
  text: string;
  createdAt: string; // ISO
  status: "sent" | "delivered" | "read";
  kind?: "text" | "system" | "image";
  imageUrl?: string;
};

export type ChatConversation = {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
  unread: number;
  lastSeen?: string;
  messages: ChatMessage[];
  isGroup?: boolean;
  members?: string[]; // display names
};

const t = (mins: number) => new Date(Date.now() - mins * 60_000).toISOString();

export const dummyConversations: ChatConversation[] = [
  {
    id: "c1",
    name: "Maria Santos",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80",
    online: true,
    unread: 2,
    messages: [
      { id: "m1", authorId: "c1", text: "Hi! Are we still on for Sunday rehearsal?", createdAt: t(45), status: "read" },
      { id: "m2", authorId: "me", text: "Yes! 4pm at the main hall.", createdAt: t(40), status: "read" },
      { id: "m3", authorId: "c1", text: "Perfect 🎶 I'll bring the new sheet music.", createdAt: t(8), status: "delivered" },
      { id: "m4", authorId: "c1", text: "Also — can you confirm the alto count?", createdAt: t(6), status: "delivered" },
    ],
  },
  {
    id: "c2",
    name: "Joshua Reyes",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80",
    online: true,
    unread: 0,
    messages: [
      { id: "m1", authorId: "me", text: "Sent you the recording, let me know what you think.", createdAt: t(120), status: "read" },
      { id: "m2", authorId: "c2", text: "Sounds incredible 🔥", createdAt: t(110), status: "read" },
    ],
  },
  {
    id: "c3",
    name: "Anna Dela Cruz",
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&h=200&q=80",
    online: false,
    unread: 1,
    lastSeen: "2h ago",
    messages: [
      { id: "m1", authorId: "c3", text: "Will the youth choir join the Christmas service?", createdAt: t(180), status: "delivered" },
    ],
  },
  {
    id: "c4",
    name: "Sopranos Section",
    avatar:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=200&h=200&q=80",
    online: false,
    unread: 0,
    lastSeen: "yesterday",
    messages: [
      { id: "m1", authorId: "c4", text: "Reminder: voice warmups before 4pm.", createdAt: t(60 * 24), status: "read" },
      { id: "m2", authorId: "me", text: "Thanks for the heads up!", createdAt: t(60 * 23), status: "read" },
    ],
  },
  {
    id: "c5",
    name: "Pastor Liam",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&h=200&q=80",
    online: true,
    unread: 0,
    messages: [
      { id: "m1", authorId: "c5", text: "Blessings on your week 🙏", createdAt: t(300), status: "read" },
    ],
  },
  {
    id: "c6",
    name: "Grace Lim",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&h=200&q=80",
    online: false,
    unread: 0,
    lastSeen: "3d ago",
    messages: [
      { id: "m1", authorId: "me", text: "Welcome to the choir family! 💜", createdAt: t(60 * 72), status: "read" },
      { id: "m2", authorId: "c6", text: "Thank you so much!", createdAt: t(60 * 70), status: "read" },
    ],
  },
];

export const cannedReplies = [
  "Got it, thanks! 🙌",
  "Sounds good to me.",
  "Let me check and get back to you.",
  "Amen to that 🙏",
  "Perfect, see you then!",
];
