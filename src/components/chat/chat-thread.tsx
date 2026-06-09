import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Lock, MoreVertical, Phone, Users, Video } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./message-bubble";
import { MessageComposer } from "./message-composer";
import { TypingIndicator } from "./typing-indicator";
import type { ChatConversation, ChatMessage } from "@/lib/dummy-chat";
import { cannedReplies } from "@/lib/dummy-chat";

export function ChatThread({
  conversation,
  onBack,
}: {
  conversation: ChatConversation;
  onBack?: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(conversation.messages);
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const isGroup = !!conversation.isGroup;

  useEffect(() => {
    setMessages(conversation.messages);
    setTyping(false);
  }, [conversation.id, conversation.messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = ({ text, imageUrl }: { text: string; imageUrl?: string }) => {
    const msg: ChatMessage = {
      id: crypto.randomUUID(),
      authorId: "me",
      text,
      createdAt: new Date().toISOString(),
      status: "sent",
      kind: imageUrl ? "image" : "text",
      imageUrl,
    };
    setMessages((m) => [...m, msg]);

    setTimeout(() => {
      setMessages((m) => m.map((x) => (x.id === msg.id ? { ...x, status: "delivered" as const } : x)));
    }, 600);

    setTimeout(() => setTyping(true), 900);
    setTimeout(() => {
      setTyping(false);
      const replyAuthor =
        isGroup && conversation.members && conversation.members.length > 0
          ? conversation.members[Math.floor(Math.random() * conversation.members.length)]
          : conversation.name;
      const reply: ChatMessage = {
        id: crypto.randomUUID(),
        authorId: isGroup ? `member-${replyAuthor}` : conversation.id,
        authorName: isGroup ? replyAuthor : undefined,
        text: cannedReplies[Math.floor(Math.random() * cannedReplies.length)],
        createdAt: new Date().toISOString(),
        status: "delivered",
      };
      setMessages((m) => [
        ...m.map((x) => (x.id === msg.id ? { ...x, status: "read" as const } : x)),
        reply,
      ]);
    }, 2200);
  };

  const subtitle = isGroup
    ? `Group · ${conversation.members?.join(", ") ?? ""}`
    : typing
      ? "typing…"
      : conversation.online
        ? "Online"
        : `Last seen ${conversation.lastSeen ?? "recently"}`;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-background">
      <header className="flex items-center gap-3 border-b border-border/60 bg-background/95 px-3 py-3 backdrop-blur-xl">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden" aria-label="Back to chats">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <div className="relative">
          {isGroup ? (
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-white"
              style={{ background: "var(--chat-gradient)" }}
            >
              <Users className="h-5 w-5" />
            </div>
          ) : (
            <Avatar className="h-10 w-10">
              <AvatarImage src={conversation.avatar} alt={conversation.name} />
              <AvatarFallback>{conversation.name[0]}</AvatarFallback>
            </Avatar>
          )}
          {!isGroup && conversation.online && (
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-sm font-semibold text-foreground">{conversation.name}</p>
            <Lock className="h-3 w-3 text-emerald-600" aria-label="End-to-end encrypted" />
          </div>
          <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
        {!isGroup && (
          <>
            <Button variant="ghost" size="icon" aria-label="Voice call">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Video call">
              <Video className="h-4 w-4" />
            </Button>
          </>
        )}
        <Button variant="ghost" size="icon" aria-label="More">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </header>

      <div className="flex items-center justify-center px-4 py-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-medium text-emerald-700 dark:text-emerald-400">
          <Lock className="h-3 w-3" />
          Messages are end-to-end encrypted
        </span>
      </div>

      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-2 px-4 py-3" aria-live="polite">
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} showSenderName={isGroup} />
          ))}
          {typing && (
            <div className="flex justify-start">
              <TypingIndicator />
            </div>
          )}
          <div ref={endRef} />
        </div>
      </ScrollArea>

      <MessageComposer onSend={handleSend} />
    </div>
  );
}
