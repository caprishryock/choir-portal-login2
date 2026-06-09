import { MessageCircle, Lock } from "lucide-react";

export function ChatEmptyState() {
  return (
    <div className="hidden flex-1 flex-col items-center justify-center gap-4 bg-muted/20 p-8 text-center md:flex">
      <div
        className="flex h-20 w-20 items-center justify-center rounded-full text-white"
        style={{ background: "var(--chat-gradient)", boxShadow: "var(--chat-glow)" }}
      >
        <MessageCircle className="h-10 w-10" />
      </div>
      <div>
        <h3 className="text-lg font-semibold tracking-tight">Your messages</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Pick a conversation from the left to start chatting with fellow choir members.
        </p>
      </div>
      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
        <Lock className="h-3 w-3" />
        End-to-end encrypted
      </div>
    </div>
  );
}
