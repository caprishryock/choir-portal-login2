import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { QrCode, Pencil, Upload, X, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QrScanner } from "@/components/qr-scanner";
import { recordAttendance } from "@/lib/attendance-scan.functions";
import { markAbsentForService } from "@/lib/attendance-closing.functions";
import { useMembers } from "@/lib/members-store";

export const Route = createFileRoute("/admin/attendance-qr")({
  head: () => ({
    meta: [
      { title: "Attendance QR — Choir Portal Admin" },
      {
        name: "description",
        content:
          "Focus a single active service and scan member QR codes to record attendance.",
      },
    ],
  }),
  component: AttendanceQrPage,
});

type Service = {
  slug: string;
  title: string;
  weekday: number;
  hour: number;
  minute: number;
  image: string;
};

const services: Service[] = [
  {
    slug: "saturday-1800",
    title: "Saturday 6:00 PM Service",
    weekday: 6,
    hour: 18,
    minute: 0,
    image:
      "https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?auto=format&fit=crop&w=600&h=600&q=80",
  },
  {
    slug: "sunday-0730",
    title: "Sunday 7:30 AM Service",
    weekday: 0,
    hour: 7,
    minute: 30,
    image:
      "https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=600&h=600&q=80",
  },
  {
    slug: "sunday-1000",
    title: "Sunday 10:00 AM Service",
    weekday: 0,
    hour: 10,
    minute: 0,
    image:
      "https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=600&h=600&q=80",
  },
  {
    slug: "sunday-1500",
    title: "Sunday 3:00 PM Service",
    weekday: 0,
    hour: 15,
    minute: 0,
    image:
      "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=600&h=600&q=80",
  },
];

const DEFAULT_SLUG = "saturday-1800";
const STORAGE_KEY = "inchoir:attendance-qr:active-slug";
const CHOIR_STORAGE_KEY = "inchoir:attendance-qr:choir-names";
const DATE_STORAGE_KEY = "inchoir:attendance-qr:dates";
const IMAGE_STORAGE_KEY = "inchoir:attendance-qr:images";
const SCANNED_MEMBERS_STORAGE_KEY = "inchoir:attendance-qr:scanned-members";
const SERVICE_CLOSED_STORAGE_KEY = "inchoir:attendance-qr:service-closed";

const DEFAULT_CHOIR_NAMES: Record<string, string> = {
  "saturday-1800": "St. Cecilia Choir",
};

const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/svg+xml"];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB cap for localStorage

function getNextOccurrence(weekday: number, hour: number, minute: number): Date {
  const now = new Date();
  const next = new Date(now);
  const dayDiff = (weekday - now.getDay() + 7) % 7;
  next.setDate(now.getDate() + dayDiff);
  next.setHours(hour, minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 7);
  return next;
}

function formatNext(d: Date) {
  return new Intl.DateTimeFormat("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

function toDateInputValue(d: Date) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseDateInputValue(v: string, hour: number, minute: number): Date | null {
  if (!v) return null;
  const [y, m, d] = v.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d, hour, minute, 0, 0);
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function AttendanceQrPage() {
  const allMembers = useMembers();
  const [activeSlug, setActiveSlug] = useState<string>(DEFAULT_SLUG);
  const [choirNames, setChoirNames] = useState<Record<string, string>>(DEFAULT_CHOIR_NAMES);
  const [serviceDates, setServiceDates] = useState<Record<string, string>>({});
  const [serviceImages, setServiceImages] = useState<Record<string, string>>({});
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [pendingSlug, setPendingSlug] = useState<string>(DEFAULT_SLUG);
  const [pendingChoirName, setPendingChoirName] = useState<string>("");
  const [pendingDate, setPendingDate] = useState<string>("");
  const [pendingImage, setPendingImage] = useState<string>("");
  const [dragOver, setDragOver] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scannedMembers, setScannedMembers] = useState<Set<string>>(new Set());
  const [serviceClosed, setServiceClosed] = useState(false);
  const [closingDialog, setClosingDialog] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const record = useServerFn(recordAttendance);
  const markAbsent = useServerFn(markAbsentForService);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && services.some((s) => s.slug === saved)) {
        setActiveSlug(saved);
      }
      const savedNames = localStorage.getItem(CHOIR_STORAGE_KEY);
      if (savedNames) {
        setChoirNames({ ...DEFAULT_CHOIR_NAMES, ...JSON.parse(savedNames) });
      }
      const savedDates = localStorage.getItem(DATE_STORAGE_KEY);
      if (savedDates) setServiceDates(JSON.parse(savedDates));
      const savedImages = localStorage.getItem(IMAGE_STORAGE_KEY);
      if (savedImages) setServiceImages(JSON.parse(savedImages));
      const savedScanned = localStorage.getItem(SCANNED_MEMBERS_STORAGE_KEY);
      if (savedScanned) setScannedMembers(new Set(JSON.parse(savedScanned)));
      const savedClosed = localStorage.getItem(SERVICE_CLOSED_STORAGE_KEY);
      if (savedClosed) setServiceClosed(JSON.parse(savedClosed));
    } catch {
      // ignore
    }
  }, []);

  const active =
    services.find((s) => s.slug === activeSlug) ??
    services.find((s) => s.slug === DEFAULT_SLUG)!;
  const activeChoirName = (
    choirNames[active.slug] ?? DEFAULT_CHOIR_NAMES[active.slug] ?? ""
  ).trim();
  const activeImage = serviceImages[active.slug] || active.image;
  const activeDate =
    parseDateInputValue(serviceDates[active.slug] ?? "", active.hour, active.minute) ??
    getNextOccurrence(active.weekday, active.hour, active.minute);

  // Members without attendance record
  const absentMembers = allMembers.filter((m) => !scannedMembers.has(m.id));

  const openSwitcher = () => {
    setPendingSlug(activeSlug);
    setPendingChoirName(choirNames[activeSlug] ?? DEFAULT_CHOIR_NAMES[activeSlug] ?? "");
    setPendingDate(
      serviceDates[activeSlug] ??
        toDateInputValue(
          getNextOccurrence(active.weekday, active.hour, active.minute),
        ),
    );
    setPendingImage(serviceImages[activeSlug] ?? "");
    setSwitcherOpen(true);
  };

  const handlePendingSlugChange = (slug: string) => {
    const svc = services.find((s) => s.slug === slug)!;
    setPendingSlug(slug);
    setPendingChoirName(choirNames[slug] ?? DEFAULT_CHOIR_NAMES[slug] ?? "");
    setPendingDate(
      serviceDates[slug] ??
        toDateInputValue(getNextOccurrence(svc.weekday, svc.hour, svc.minute)),
    );
    setPendingImage(serviceImages[slug] ?? "");
  };

  const handleFile = (file: File | undefined | null) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Unsupported file type", {
        description: "Please upload a .jpeg, .png, or .svg file.",
      });
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error("File too large", { description: "Max size is 2 MB." });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPendingImage(reader.result);
    };
    reader.onerror = () => toast.error("Could not read file");
    reader.readAsDataURL(file);
  };

  const confirmSwitch = () => {
    const trimmed = pendingChoirName.trim();
    const nextNames = { ...choirNames, [pendingSlug]: trimmed };
    const nextDates = { ...serviceDates, [pendingSlug]: pendingDate };
    const nextImages = { ...serviceImages };
    if (pendingImage) nextImages[pendingSlug] = pendingImage;
    else delete nextImages[pendingSlug];

    setActiveSlug(pendingSlug);
    setChoirNames(nextNames);
    setServiceDates(nextDates);
    setServiceImages(nextImages);
    setScannedMembers(new Set()); // Reset scanned members when switching services
    setServiceClosed(false); // Reset closed status
    try {
      localStorage.setItem(STORAGE_KEY, pendingSlug);
      localStorage.setItem(CHOIR_STORAGE_KEY, JSON.stringify(nextNames));
      localStorage.setItem(DATE_STORAGE_KEY, JSON.stringify(nextDates));
      localStorage.setItem(SCANNED_MEMBERS_STORAGE_KEY, JSON.stringify([]));
      localStorage.setItem(SERVICE_CLOSED_STORAGE_KEY, JSON.stringify(false));
      try {
        localStorage.setItem(IMAGE_STORAGE_KEY, JSON.stringify(nextImages));
      } catch {
        toast.error("Image too large to save", {
          description: "Try a smaller image; other changes were saved.",
        });
      }
    } catch {
      // ignore
    }
    setSwitcherOpen(false);
  };

  const closeScan = () => {
    setScanOpen(false);
    setSubmitting(false);
  };

  const handleDecode = async (text: string) => {
    if (submitting) return;
    const value = text.trim();
    const memberId = UUID_RE.test(value) ? value : value.match(UUID_RE)?.[0] ?? null;
    if (!memberId) {
      toast.error("Invalid QR code", {
        description: "Scanned code is not a valid member ID.",
      });
      return;
    }
    setSubmitting(true);
    try {
      await record({
        data: {
          memberId,
          serviceSlug: active.slug,
          serviceTitle: active.title,
        },
      });
      // Add member to scanned list
      const newScanned = new Set(scannedMembers);
      newScanned.add(memberId);
      setScannedMembers(newScanned);
      localStorage.setItem(SCANNED_MEMBERS_STORAGE_KEY, JSON.stringify(Array.from(newScanned)));
      
      const labelSuffix = activeChoirName
        ? `${activeChoirName} · ${active.title}`
        : active.title;
      toast.success("Attendance recorded", {
        description: `Member ${memberId.slice(0, 8)}… checked in to ${labelSuffix}.",
      });
      setTimeout(closeScan, 1200);
    } catch (e) {
      toast.error("Failed to record attendance", {
        description: e instanceof Error ? e.message : "Unknown error",
      });
      setSubmitting(false);
    }
  };

  const handleCloseService = async () => {
    setIsClosing(true);
    try {
      const absentMemberIds = absentMembers.map((m) => m.id);
      await markAbsent({
        data: {
          serviceSlug: active.slug,
          memberIds: absentMemberIds,
        },
      });
      setServiceClosed(true);
      localStorage.setItem(SERVICE_CLOSED_STORAGE_KEY, JSON.stringify(true));
      toast.success("Service closed", {
        description: `Marked ${absentMemberIds.length} members as absent.`,
      });
      setClosingDialog(false);
    } catch (e) {
      toast.error("Failed to close service", {
        description: e instanceof Error ? e.message : "Unknown error",
      });
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Attendance QR</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          One active service at a time. Scan a member's QR code to record their attendance
          for the chosen schedule.
        </p>
      </header>

      <div
        className="relative flex items-start gap-5 rounded-2xl border border-border/60 bg-card p-5 sm:gap-6 sm:p-6"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Edit schedule"
          title="Edit schedule"
          onClick={openSwitcher}
          className="absolute right-3 top-3 h-8 w-8 text-muted-foreground hover:text-foreground"
        >
          <Pencil className="h-4 w-4" />
        </Button>

        <div className="aspect-square h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-muted sm:h-28 sm:w-28">
          <img
            src={activeImage}
            alt={activeChoirName || active.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 pr-10">
          <div>
            {activeChoirName ? (
              <button
                type="button"
                onClick={openSwitcher}
                className="mb-1.5 block cursor-pointer text-left"
                aria-label="Edit choir group name"
              >
                <h2 className="text-lg font-bold leading-snug tracking-tight text-primary">
                  {activeChoirName}
                </h2>
              </button>
            ) : (
              <button
                type="button"
                onClick={openSwitcher}
                className="mb-1.5 block text-left text-[11px] italic text-muted-foreground hover:text-foreground"
              >
                Click to assign Choir Name
              </button>
            )}
            <h3 className="truncate text-sm font-semibold text-foreground">{active.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">Next: {formatNext(activeDate)}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5"
              onClick={() => setScanOpen(true)}
              disabled={serviceClosed}
            >
              <QrCode className="h-3.5 w-3.5" /> Scan QR
            </Button>
            {!serviceClosed && absentMembers.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-orange-600 hover:text-orange-700"
                onClick={() => setClosingDialog(true)}
              >
                <AlertCircle className="h-3.5 w-3.5" /> End Service
              </Button>
            )}
            {serviceClosed && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-green-600">
                <CheckCircle2 className="h-3.5 w-3.5" /> Service Closed
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Attendance Summary */}
      {scannedMembers.size > 0 || serviceClosed ? (
        <div className="rounded-2xl border border-border/60 bg-card p-4 sm:p-6" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Attendance Summary</p>
              <p className="mt-2 text-sm text-foreground">
                <span className="font-bold text-green-600">{scannedMembers.size}</span> Present ·{" "}
                <span className="font-bold text-orange-600">{absentMembers.length}</span> Absent
              </p>
            </div>
            {!serviceClosed && absentMembers.length > 0 && (
              <Button
                size="sm"
                variant="default"
                onClick={() => setClosingDialog(true)}
              >
                Close Service & Mark Absent
              </Button>
            )}
          </div>
        </div>
      ) : null}

      <Dialog open={switcherOpen} onOpenChange={setSwitcherOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit active service card</DialogTitle>
            <DialogDescription>
              Customize the choir name, time slot, date, and logo for the active card.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="qr-choir-name">Choir Group Name</Label>
              <Input
                id="qr-choir-name"
                value={pendingChoirName}
                onChange={(e) => setPendingChoirName(e.target.value)}
                placeholder="e.g. Raise d' Praise Choir (South)"
                maxLength={60}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="qr-schedule">Time Slot</Label>
              <Select value={pendingSlug} onValueChange={handlePendingSlugChange}>
                <SelectTrigger id="qr-schedule">
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.slug} value={s.slug}>
                      {s.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="qr-date">Service Date</Label>
              <Input
                id="qr-date"
                type="date"
                value={pendingDate}
                onChange={(e) => setPendingDate(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label>Choir Logo / Image</Label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`flex cursor-pointer items-center gap-3 rounded-md border border-dashed p-3 transition-colors ${
                  dragOver ? "border-primary bg-primary/5" : "border-input hover:bg-muted/50"
                }`}
              >
                <div className="aspect-square h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                  <img
                    src={pendingImage || services.find((s) => s.slug === pendingSlug)!.image}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Choir Logo / Image
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Drag &amp; drop or click. JPEG, PNG, or SVG · max 2 MB.
                  </span>
                </div>
                {pendingImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 shrink-0"
                    aria-label="Remove uploaded image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingImage("");
                    }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.svg,image/jpeg,image/png,image/svg+xml"
                className="hidden"
                onChange={(e) => {
                  handleFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSwitcherOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmSwitch}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={scanOpen} onOpenChange={(o) => (o ? setScanOpen(true) : closeScan())}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{active.title}</DialogTitle>
            <DialogDescription>
              {activeChoirName ? `${activeChoirName} · ` : ""}Next: {formatNext(activeDate)}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-2">
            {scanOpen && (
              <ClientOnly
                fallback={
                  <div className="flex h-[280px] w-[280px] items-center justify-center rounded-xl border border-border bg-muted text-xs text-muted-foreground">
                    Starting camera…
                  </div>
                }
              >
                <QrScanner
                  onDecode={handleDecode}
                  onError={(msg) => toast.error("Camera error", { description: msg })}
                />
              </ClientOnly>
            )}
            <p className="text-center text-xs text-muted-foreground">
              Please align the member's attendance QR code inside the box to automatically record
              their attendance.
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Close Service Confirmation Dialog */}
      <Dialog open={closingDialog} onOpenChange={setClosingDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Close Service & Mark Absent</DialogTitle>
            <DialogDescription>
              This will mark all {absentMembers.length} members with no attendance record as <strong>Absent</strong>.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {absentMembers.length > 0 && (
            <div className="my-4 max-h-48 overflow-y-auto rounded-lg border border-border/60 bg-muted/30 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Members to be marked Absent:
              </p>
              <ul className="space-y-1 text-xs">
                {absentMembers.map((m) => (
                  <li key={m.id} className="text-foreground">
                    {m.name} <span className="text-muted-foreground">({m.voice})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setClosingDialog(false)}
              disabled={isClosing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleCloseService}
              disabled={isClosing}
            >
              {isClosing ? "Closing..." : "Close & Mark Absent"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
