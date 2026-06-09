import { useState } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { ConversationList } from "./conversation-list";
import { ChatThread } from "./chat-thread";
import { ChatEmptyState } from "./chat-empty-state";
import { NewGroupDialog } from "./new-group-dialog";
import { dummyConversations, type ChatConversation } from "@/lib/dummy-chat";
import { cn } from "@/lib/utils";

export function ChatDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [conversations, setConversations] = useState<ChatConversation[]>(dummyConversations);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const selected = conversations.find((c) => c.id === selectedId) ?? null;

  const handleCreateGroup = (name: string, memberIds: string[]) => {
    const memberNames = memberIds
      .map((id) => conversations.find((c) => c.id === id)?.name)
      .filter((n): n is string => !!n);
    const id = crypto.randomUUID();
    const group: ChatConversation = {
      id,
      name,
      avatar: "",
      online: false,
      unread: 0,
      isGroup: true,
      members: memberNames,
      messages: [
        {
          id: crypto.randomUUID(),
          authorId: "system",
          text: `Group created · ${memberNames.length + 1} members`,
          createdAt: new Date().toISOString(),
          status: "read",
          kind: "system",
        },
      ],
    };
    setConversations((prev) => [group, ...prev]);
    setSelectedId(id);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex h-full w-full gap-0 overflow-hidden border-l border-border/60 bg-background p-0 sm:max-w-[960px]"
      >
        <VisuallyHidden>
          <SheetTitle>Messages</SheetTitle>
        </VisuallyHidden>

        {/* Conversation list */}
        <div
          className={cn(
            "h-full min-h-0 w-full md:block md:w-80",
            selected ? "hidden md:block" : "block",
          )}
        >
          <ConversationList
            conversations={conversations}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onNewGroup={() => setNewGroupOpen(true)}
          />
        </div>

        {/* Thread / empty */}
        <div
          className={cn(
            "h-full min-h-0 flex-1",
            selected ? "flex" : "hidden md:flex",
          )}
        >
          {selected ? (
            <ChatThread conversation={selected} onBack={() => setSelectedId(null)} />
          ) : (
            <ChatEmptyState />
          )}
        </div>

        <NewGroupDialog
          open={newGroupOpen}
          onOpenChange={setNewGroupOpen}
          conversations={conversations}
          onCreate={handleCreateGroup}
        />
      </SheetContent>
    </Sheet>
  );
}
