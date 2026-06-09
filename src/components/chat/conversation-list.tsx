import { useMemo, useState } from "react";
import { Search, Users, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatConversation } from "@/lib/dummy-chat";

function relTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  onNewGroup,
}: {
  conversations: ChatConversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNewGroup: () => void;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return conversations;
    return conversations.filter((c) => c.name.toLowerCase().includes(needle));
  }, [q, conversations]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col border-r border-border/60 bg-background md:w-80">
      <div className="border-b border-border/60 p-3">
        <h2 className="mb-3 text-lg font-bold tracking-tight">Chats</h2>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search conversations…"
              aria-label="Search conversations"
              className="h-9 rounded-full border-border/60 bg-muted/40 pl-9 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={onNewGroup}
            aria-label="New group chat"
            title="New group chat"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-all hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            style={{ background: "var(--chat-gradient)", boxShadow: "var(--chat-glow)" }}
          >
            <UserPlus className="h-4 w-4" />
          </button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <ul className="p-1">
          {filtered.map((c) => {
            const last = c.messages[c.messages.length - 1];
            const isActive = c.id === selectedId;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onSelect(c.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-accent",
                    isActive && "bg-accent",
                  )}
                >
                  <div className="relative shrink-0">
                    {c.isGroup ? (
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-full text-white"
                        style={{ background: "var(--chat-gradient)" }}
                      >
                        <Users className="h-5 w-5" />
                      </div>
                    ) : (
                      <Avatar className="h-11 w-11">
                        <AvatarImage src={c.avatar} alt={c.name} />
                        <AvatarFallback>{c.name[0]}</AvatarFallback>
                      </Avatar>
                    )}
                    {!c.isGroup && c.online && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">{c.name}</p>
                      {last && (
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {relTime(last.createdAt)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs text-muted-foreground">
                        {c.isGroup && last?.kind === "system"
                          ? last.text
                          : last
                            ? (last.authorId === "me" ? "You: " : c.isGroup && last.authorName ? `${last.authorName}: ` : "") + last.text
                            : c.isGroup
                              ? `Group · ${c.members?.length ?? 0} members`
                              : "No messages yet"}
                      </p>
                      {c.unread > 0 && (
                        <span
                          className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold text-white"
                          style={{ background: "var(--chat-gradient)" }}
                        >
                          {c.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
          {filtered.length === 0 && (
            <li className="px-4 py-8 text-center text-xs text-muted-foreground">No matches</li>
          )}
        </ul>
      </ScrollArea>
    </div>
  );
}
