import { Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/dummy-chat";

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const senderColors = [
  "text-rose-500",
  "text-amber-500",
  "text-emerald-500",
  "text-sky-500",
  "text-violet-500",
  "text-fuchsia-500",
];

function senderColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return senderColors[Math.abs(h) % senderColors.length];
}

export function MessageBubble({
  message,
  showSenderName,
}: {
  message: ChatMessage;
  showSenderName?: boolean;
}) {
  if (message.kind === "system") {
    return (
      <div className="flex w-full justify-center py-1">
        <span className="rounded-full bg-muted px-3 py-1 text-[10px] font-medium text-muted-foreground">
          {message.text}
        </span>
      </div>
    );
  }

  const isMe = message.authorId === "me";
  return (
    <div className={cn("flex w-full", isMe ? "justify-end" : "justify-start")}>
      <div className="flex max-w-[78%] flex-col">
        {showSenderName && !isMe && message.authorName && (
          <span className={cn("mb-0.5 ml-1 text-[10px] font-semibold", senderColor(message.authorName))}>
            {message.authorName}
          </span>
        )}
        <div
          className={cn(
            "group relative rounded-2xl px-3.5 py-2 text-sm shadow-sm transition-all",
            isMe ? "rounded-br-md text-white" : "rounded-bl-md bg-muted text-foreground",
          )}
          style={isMe ? { background: "var(--chat-gradient)" } : undefined}
        >
          {message.kind === "image" && message.imageUrl && (
            <img
              src={message.imageUrl}
              alt={message.text || "Shared image"}
              className="mb-1 max-h-64 w-auto rounded-lg object-cover"
            />
          )}
          {message.text && (
            <p className="whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>
          )}
          <div
            className={cn(
              "mt-1 flex items-center justify-end gap-1 text-[10px]",
              isMe ? "text-white/80" : "text-muted-foreground",
            )}
          >
            <span>{formatTime(message.createdAt)}</span>
            {isMe && (
              <>
                {message.status === "sent" && <Check className="h-3 w-3" />}
                {message.status === "delivered" && <CheckCheck className="h-3 w-3" />}
                {message.status === "read" && <CheckCheck className="h-3 w-3 text-sky-200" />}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
