import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { submitRsvp } from "@/lib/rsvp.functions";

interface RSVPDialogProps {
  isOpen: boolean;
  onClose: () => void;
  eventTitle?: string;
  defaultFirstName?: string;
  defaultLastName?: string;
}

const CAMPUS_OPTIONS = [
  "Main",
  "South",
  "East",
  "North",
  "Santa Rosa",
  "Bulacan",
  "Pampanga",
  "Naic",
  "Kawit",
  "Cainta",
  "Others",
] as const;

export function RSVPDialog({
  isOpen,
  onClose,
  eventTitle = "Event",
  defaultFirstName = "",
  defaultLastName = "",
}: RSVPDialogProps) {
  const [firstName, setFirstName] = useState(defaultFirstName);
  const [lastName, setLastName] = useState(defaultLastName);
  const [attending, setAttending] = useState<"yes" | "no" | "">("");
  const [campus, setCampus] = useState<string>("");
  const [otherCampus, setOtherCampus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitRsvpFn = useServerFn(submitRsvp);

  // Re-seed defaults whenever the dialog opens
  useEffect(() => {
    if (isOpen) {
      setFirstName(defaultFirstName);
      setLastName(defaultLastName);
    }
  }, [isOpen, defaultFirstName, defaultLastName]);

  const handleClose = () => {
    setFirstName(defaultFirstName);
    setLastName(defaultLastName);
    setAttending("");
    setCampus("");
    setOtherCampus("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstName || !lastName || !attending || !campus) {
      toast.error("Please fill in all required fields");
      return;
    }
    const resolvedCampus = campus === "Others" ? otherCampus.trim() : campus;
    if (campus === "Others" && !resolvedCampus) {
      toast.error("Please specify your campus");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitRsvpFn({
        data: {
          eventTitle,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          attending: attending === "yes",
          campus: resolvedCampus,
        },
      });
      toast.success("RSVP submitted — see you there!");
      handleClose();
    } catch (error) {
      console.error("Error submitting RSVP:", error);
      toast.error("Failed to submit RSVP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-border/60 bg-card p-6 shadow-lg sm:max-w-lg">
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6 pr-8">
          <h2 className="text-2xl font-bold text-foreground">RSVP</h2>
          <p className="mt-1 text-sm text-muted-foreground">{eventTitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-sm font-semibold">
                First Name *
              </Label>
              <Input
                id="firstName"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-10 rounded-lg border-border/60"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-sm font-semibold">
                Last Name *
              </Label>
              <Input
                id="lastName"
                placeholder="Doe"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="h-10 rounded-lg border-border/60"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-semibold">Will you attend? *</Label>
            <RadioGroup value={attending} onValueChange={(v) => setAttending(v as "yes" | "no")}>
              <div className="flex items-center gap-3">
                <RadioGroupItem value="yes" id="attending-yes" />
                <Label htmlFor="attending-yes" className="cursor-pointer font-normal text-foreground">
                  Yes, I will attend
                </Label>
              </div>
              <div className="flex items-center gap-3">
                <RadioGroupItem value="no" id="attending-no" />
                <Label htmlFor="attending-no" className="cursor-pointer font-normal text-foreground">
                  No, I cannot attend
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-semibold">Which campus do you usually attend? *</Label>
            <RadioGroup value={campus} onValueChange={setCampus} className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {CAMPUS_OPTIONS.map((c) => (
                  <div key={c} className="flex items-center gap-3">
                    <RadioGroupItem value={c} id={`campus-${c}`} />
                    <Label htmlFor={`campus-${c}`} className="cursor-pointer font-normal text-foreground">
                      {c}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </div>

          {campus === "Others" && (
            <div className="space-y-2 rounded-lg border border-border/60 bg-accent/30 p-3">
              <Label htmlFor="otherCampus" className="text-sm font-semibold">
                Please specify your campus
              </Label>
              <Textarea
                id="otherCampus"
                placeholder="Enter your campus name..."
                value={otherCampus}
                onChange={(e) => setOtherCampus(e.target.value)}
                className="min-h-16 rounded-lg border-border/60"
              />
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} className="flex-1 rounded-lg font-semibold">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-lg font-semibold text-primary-foreground"
              style={{ background: isSubmitting ? "var(--muted)" : "var(--gradient-primary)" }}
            >
              {isSubmitting ? "Submitting..." : "Submit RSVP"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
