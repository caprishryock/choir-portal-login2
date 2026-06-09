import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Heart, MessageCircle, X } from "lucide-react";
import { updates as initialUpdates, type Update, type Reply } from "@/lib/dummy-data";
import { useLocalState } from "@/lib/admin-store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/updates")({
  head: () => ({
    meta: [
      { title: "Choir Updates — Choir Portal" },
      { name: "description", content: "Latest activity and updates from the choir family." },
    ],
  }),
  component: UpdatesPage,
});

function relativeTime(iso: string) {
  const diff = Date.now() - +new Date(iso);
  const min = Math.round(diff / 60_000);
  if (min < 60) return `${Math.max(1, min)}m ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return `${d}d ago`;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0]?.toUpperCase())
    .join("")
    .slice(0, 2);
}

function UpdatesPage() {
  const [updates, setUpdates] = useLocalState<Update[]>("choir-updates", initialUpdates);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);
  
  // Session username management for comments
  const [sessionUsername, setSessionUsername] = useState<string | null>(null);
  const [showUsernameDialog, setShowUsernameDialog] = useState(false);
  const [usernameInput, setUsernameInput] = useState("");
  const [pendingUpdateId, setPendingUpdateId] = useState<string | null>(null);

  const handleLike = (updateId: string) => {
    setUpdates((prev) =>
      prev.map((u) => {
        if (u.id === updateId) {
          const newUserLiked = !u.userLiked;
          return {
            ...u,
            userLiked: newUserLiked,
            reactions: u.reactions + (newUserLiked ? 1 : -1),
          };
        }
        return u;
      })
    );
  };

  const handleReplyClick = (updateId: string) => {
    if (!sessionUsername) {
      // First reply in session - ask for username
      setPendingUpdateId(updateId);
      setShowUsernameDialog(true);
      setUsernameInput("");
    } else {
      // Already have username - toggle reply form
      setReplyingTo(replyingTo === updateId ? null : updateId);
      setReplyText("");
    }
  };

  const handleUsernameSubmit = () => {
    if (!usernameInput.trim()) return;
    
    setSessionUsername(usernameInput.trim());
    setShowUsernameDialog(false);
    
    // Open reply form for the pending update
    if (pendingUpdateId) {
      setReplyingTo(pendingUpdateId);
      setPendingUpdateId(null);
    }
    setReplyText("");
  };

  const handleUsernameCancel = () => {
    setShowUsernameDialog(false);
    setUsernameInput("");
    setPendingUpdateId(null);
  };

  const handleSubmitReply = async (updateId: string) => {
    if (!replyText.trim() || !sessionUsername) return;

    setSubmittingReply(true);
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 500));

      const newReply: Reply = {
        id: `reply-${Date.now()}`,
        author: sessionUsername,
        initials: getInitials(sessionUsername),
        timestamp: new Date().toISOString(),
        body: replyText,
      };

      setUpdates((prev) =>
        prev.map((u) => {
          if (u.id === updateId) {
            return {
              ...u,
              replies: [...(u.replies || []), newReply],
            };
          }
          return u;
        })
      );

      setReplyText("");
      setReplyingTo(null);
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleCancelReply = () => {
    setReplyingTo(null);
    setReplyText("");
  };

  const handleChangeUsername = () => {
    setShowUsernameDialog(true);
    setUsernameInput(sessionUsername || "");
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Choir Updates</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A timeline of what's happening across the choir family.
        </p>
        {sessionUsername && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2">
            <span className="text-sm text-foreground">
              Commenting as: <span className="font-semibold">{sessionUsername}</span>
            </span>
            <button
              onClick={handleChangeUsername}
              className="ml-auto text-xs font-semibold text-primary hover:underline"
            >
              Change
            </button>
          </div>
        )}
      </header>

      {/* Username Dialog */}
      <Dialog open={showUsernameDialog} onOpenChange={setShowUsernameDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>What's your name?</DialogTitle>
            <DialogDescription>
              Enter your name for this session's comments. You can change it anytime.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Enter your name"
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  handleUsernameSubmit();
                }
              }}
              autoFocus
            />
            <div className="flex gap-2">
              <Button
                onClick={handleUsernameSubmit}
                disabled={!usernameInput.trim()}
                className="flex-1"
              >
                Continue
              </Button>
              <Button
                onClick={handleUsernameCancel}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ul className="flex flex-col gap-3">
        {updates.map((u) => (
          <li
            key={u.id}
            className="rounded-2xl border border-border/60 bg-card p-5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-primary-foreground"
                style={{ background: "var(--gradient-primary)" }}
              >
                {u.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{u.author}</p>
                  <span className="text-[11px] text-muted-foreground">
                    {relativeTime(u.timestamp)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">{u.body}</p>
                <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                  <button
                    onClick={() => handleLike(u.id)}
                    className={`inline-flex items-center gap-1 transition-colors ${
                      u.userLiked
                        ? "text-primary"
                        : "hover:text-primary"
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${u.userLiked ? "fill-current" : ""}`}
                    />
                    {u.reactions}
                  </button>
                  <button
                    onClick={() => handleReplyClick(u.id)}
                    className="inline-flex items-center gap-1 transition-colors hover:text-primary"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Reply
                  </button>
                </div>

                {/* Replies section */}
                {u.replies && u.replies.length > 0 && (
                  <div className="mt-4 space-y-3 border-t border-border/40 pt-4">
                    {u.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-2">
                        <div
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-primary-foreground"
                          style={{ background: "var(--gradient-primary)" }}
                        >
                          {reply.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-semibold text-foreground">{reply.author}</p>
                            <span className="text-[10px] text-muted-foreground">
                              {relativeTime(reply.timestamp)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-foreground/80">
                            {reply.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reply form */}
                {replyingTo === u.id && (
                  <div className="mt-4 space-y-2 border-t border-border/40 pt-4">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      className="w-full rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSubmitReply(u.id)}
                        disabled={!replyText.trim() || submittingReply}
                        className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submittingReply ? "Submitting..." : "Submit"}
                      </button>
                      <button
                        onClick={handleCancelReply}
                        disabled={submittingReply}
                        className="rounded-lg border border-border/60 px-4 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
