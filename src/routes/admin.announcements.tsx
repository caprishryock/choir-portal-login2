import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, ImagePlus, Pin, Star, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  deleteAnnouncement,
  fetchAllAnnouncements,
  setPublished,
  upsertAnnouncement,
  uploadAnnouncementImage,
  type AnnouncementCategory,
  type AnnouncementInput,
  type AnnouncementRow,
} from "@/lib/announcements";

export const Route = createFileRoute("/admin/announcements")({
  head: () => ({
    meta: [
      { title: "Manage Announcements — Choir Portal Admin" },
      { name: "description", content: "Create, edit, and publish choir announcements." },
    ],
  }),
  component: ManageAnnouncements,
});

const categories: AnnouncementCategory[] = [
  "Rehearsal",
  "Service",
  "Concert",
  "Ministry",
  "Competition",
  "Notice",
];

const emptyDraft: AnnouncementInput = {
  title: "",
  category: "Rehearsal",
  event_date: new Date().toISOString(),
  description: "",
  priority: "normal",
  author: "Administrator",
  pinned: false,
  featured: false,
  published: true,
  image_url: null,
};

function ManageAnnouncements() {
  const qc = useQueryClient();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["announcements", "admin"],
    queryFn: fetchAllAnnouncements,
  });

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementInput>(emptyDraft);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["announcements"] });
  };

  const saveMut = useMutation({
    mutationFn: upsertAnnouncement,
    onSuccess: () => {
      invalidate();
      setSheetOpen(false);
      toast.success(editing.id ? "Announcement updated." : "Announcement created.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteMut = useMutation({
    mutationFn: deleteAnnouncement,
    onSuccess: () => {
      invalidate();
      setDeleteId(null);
      toast.success("Announcement deleted.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const togglePublishMut = useMutation({
    mutationFn: ({ id, published }: { id: string; published: boolean }) =>
      setPublished(id, published),
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const openCreate = () => {
    setEditing(emptyDraft);
    setSheetOpen(true);
  };

  const openEdit = (a: AnnouncementRow) => {
    setEditing({
      id: a.id,
      title: a.title,
      category: a.category,
      event_date: a.event_date,
      description: a.description,
      author: a.author,
      priority: a.priority,
      pinned: a.pinned,
      featured: a.featured,
      published: a.published,
      image_url: a.image_url,
    });
    setSheetOpen(true);
  };

  const save = () => {
    if (!editing.title.trim()) {
      toast.error("Please add a title.");
      return;
    }
    saveMut.mutate(editing);
  };

  const handleFile = async (file: File) => {
    const ok = ["image/jpeg", "image/png", "image/svg+xml"].includes(file.type);
    if (!ok) {
      toast.error("Only JPEG, PNG, or SVG images are allowed.");
      return;
    }
    setUploading(true);
    try {
      const url = await uploadAnnouncementImage(file);
      setEditing((prev) => ({ ...prev, image_url: url }));
      toast.success("Image uploaded.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Manage announcements
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft, edit, and publish updates for the choir.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-1.5" style={{ background: "var(--gradient-primary)" }}>
          <Plus className="h-4 w-4" />
          New announcement
        </Button>
      </header>

      <div className="grid gap-3">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}

        {!isLoading && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-10 text-center text-sm text-muted-foreground">
            No announcements yet. Click "New announcement" to add one.
          </div>
        )}

        {items.map((a) => (
          <div
            key={a.id}
            className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5 sm:flex-row sm:items-center"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
                  {a.category}
                </span>
                {a.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
                    <Star className="h-2.5 w-2.5" />
                    Featured
                  </span>
                )}
                {a.pinned && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700">
                    <Pin className="h-2.5 w-2.5" />
                    Pinned
                  </span>
                )}
                <span
                  className={`h-2 w-2 rounded-full ${
                    a.priority === "high"
                      ? "bg-destructive"
                      : a.priority === "normal"
                        ? "bg-primary"
                        : "bg-muted-foreground/60"
                  }`}
                />
                <span className="text-xs text-muted-foreground">
                  {new Date(a.event_date).toLocaleString("en-PH", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold tracking-tight text-foreground">{a.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{a.description}</p>
            </div>

            <div className="flex items-center gap-3 sm:flex-col sm:items-end">
              <div className="flex items-center gap-2">
                <Switch
                  checked={a.published}
                  onCheckedChange={(v) =>
                    togglePublishMut.mutate({ id: a.id, published: v })
                  }
                />
                <span className="text-xs font-medium text-muted-foreground">
                  {a.published ? "Published" : "Draft"}
                </span>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" variant="outline" onClick={() => openEdit(a)} className="gap-1">
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setDeleteId(a.id)}
                  className="gap-1 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{editing.id ? "Edit announcement" : "New announcement"}</SheetTitle>
            <SheetDescription>
              {editing.id ? "Update this announcement." : "Compose a new announcement for the choir."}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4 px-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="e.g. Easter Vigil — Final Rehearsal"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={editing.category}
                  onValueChange={(v) =>
                    setEditing({ ...editing, category: v as AnnouncementCategory })
                  }
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={editing.priority}
                  onValueChange={(v) =>
                    setEditing({ ...editing, priority: v as AnnouncementInput["priority"] })
                  }
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Date & time</Label>
              <Input
                type="datetime-local"
                value={editing.event_date.slice(0, 16)}
                onChange={(e) =>
                  setEditing({ ...editing, event_date: new Date(e.target.value).toISOString() })
                }
              />
            </div>

            <div className="space-y-2">
              <Label>Body</Label>
              <Textarea
                rows={6}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Write the full announcement…"
              />
            </div>

            <div className="space-y-2">
              <Label>Cover image</Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/svg+xml,.jpg,.jpeg,.png,.svg"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleFile(f);
                  e.target.value = "";
                }}
              />
              {editing.image_url ? (
                <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 p-3">
                  <img
                    src={editing.image_url}
                    alt="cover"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <p className="truncate text-xs text-muted-foreground">{editing.image_url}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        disabled={uploading}
                      >
                        Replace
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        type="button"
                        onClick={() => setEditing({ ...editing, image_url: null })}
                        disabled={uploading}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="flex h-28 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border/60 bg-muted/30 text-center transition-colors hover:bg-muted/50"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                      <p className="text-xs font-medium text-muted-foreground">Uploading…</p>
                    </>
                  ) : (
                    <>
                      <ImagePlus className="h-5 w-5 text-muted-foreground" />
                      <p className="text-xs font-medium text-muted-foreground">
                        Click to upload JPEG, PNG, or SVG
                      </p>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Featured hero</p>
                <p className="text-xs text-muted-foreground">
                  Show in the large hero card. Only one announcement can be featured at a time.
                </p>
              </div>
              <Switch
                checked={!!editing.featured}
                onCheckedChange={(v) => setEditing({ ...editing, featured: v })}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Pin to top</p>
                <p className="text-xs text-muted-foreground">Featured at the top of the feed.</p>
              </div>
              <Switch
                checked={!!editing.pinned}
                onCheckedChange={(v) => setEditing({ ...editing, pinned: v })}
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Published</p>
                <p className="text-xs text-muted-foreground">Visible to members.</p>
              </div>
              <Switch
                checked={editing.published}
                onCheckedChange={(v) => setEditing({ ...editing, published: v })}
              />
            </div>
          </div>

          <SheetFooter className="mt-6 flex-row gap-2 px-4">
            <Button variant="outline" className="flex-1" onClick={() => setSheetOpen(false)}>
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={save}
              disabled={saveMut.isPending}
              style={{ background: "var(--gradient-primary)" }}
            >
              {saveMut.isPending ? "Saving…" : editing.id ? "Save changes" : "Create"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this announcement?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The post will be removed from the workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteId && deleteMut.mutate(deleteId)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
