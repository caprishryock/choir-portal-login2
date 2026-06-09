import { useEffect, useMemo, useState } from "react";
import { Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import type { ChatConversation } from "@/lib/dummy-chat";

export function NewGroupDialog({
  open,
  onOpenChange,
  conversations,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: ChatConversation[];
  onCreate: (name: string, memberIds: string[]) => void;
}) {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!open) {
      setName("");
      setSelected(new Set());
    }
  }, [open]);

  const candidates = useMemo(
    () => conversations.filter((c) => !c.isGroup),
    [conversations],
  );

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const canCreate = name.trim().length > 0 && selected.size >= 2;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-white"
              style={{ background: "var(--chat-gradient)" }}
            >
              <Users className="h-4 w-4" />
            </div>
            New group chat
          </DialogTitle>
          <DialogDescription>
            Pick at least 2 members and give your group a name.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="group-name" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Group name
          </Label>
          <Input
            id="group-name"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 60))}
            placeholder="e.g. Christmas Concert Team"
            maxLength={60}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Members
            </Label>
            <span className="text-[11px] text-muted-foreground">{selected.size} selected</span>
          </div>
          <ScrollArea className="h-64 rounded-lg border border-border/60">
            <ul className="p-1">
              {candidates.map((c) => {
                const checked = selected.has(c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => toggle(c.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors hover:bg-accent",
                        checked && "bg-accent",
                      )}
                    >
                      <Checkbox checked={checked} onCheckedChange={() => toggle(c.id)} aria-label={`Select ${c.name}`} />
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={c.avatar} alt={c.name} />
                        <AvatarFallback>{c.name[0]}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-foreground">{c.name}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {c.online ? "Online" : `Last seen ${c.lastSeen ?? "recently"}`}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            disabled={!canCreate}
            onClick={() => {
              onCreate(name.trim(), [...selected]);
              onOpenChange(false);
            }}
            className="text-white"
            style={{ background: "var(--chat-gradient)", boxShadow: "var(--chat-glow)" }}
          >
            Create group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
