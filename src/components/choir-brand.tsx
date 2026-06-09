import { Music2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChoirBrandMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-xl text-primary-foreground shadow-sm",
        className,
      )}
      style={{ background: "var(--gradient-primary)" }}
    >
      <Music2 className="h-4 w-4" />
    </div>
  );
}

export function ChoirWordmark() {
  return (
    <div className="flex flex-col leading-tight">
      <span className="text-sm font-bold tracking-tight text-foreground">Choir Portal</span>
      <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
        Workspace
      </span>
    </div>
  );
}
