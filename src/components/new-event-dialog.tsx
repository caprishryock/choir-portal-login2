import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface NewEventDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const SECTIONS = ["Soprano", "Alto", "Tenor", "Bass", "General"] as const;
const COLOR_CODES = [
  { value: "practice", label: "Practice", color: "bg-blue-500" },
  { value: "service", label: "Service", color: "bg-green-500" },
  { value: "concert", label: "Concert", color: "bg-purple-500" },
  { value: "other", label: "Other", color: "bg-gray-500" },
] as const;

export function NewEventDialog({ isOpen, onClose }: NewEventDialogProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    location: "",
    section: "",
    organizer: "",
    attendance: "",
    date: "",
    colorCode: "practice",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.date || !formData.location || !formData.section) {
      alert("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Replace with actual API call to your backend
      const eventData = {
        ...formData,
        timestamp: new Date().toISOString(),
      };

      console.log("New Event Submission:", eventData);
      // Example API call (uncomment when ready):
      // const response = await fetch('/api/events', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(eventData),
      // });
      // if (!response.ok) throw new Error('Failed to create event');

      alert("Event created successfully!");
      handleClose();
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Failed to create event. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      location: "",
      section: "",
      organizer: "",
      attendance: "",
      date: "",
      colorCode: "practice",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-border/60 bg-card p-6 shadow-lg max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="mb-6 pr-8">
          <h2 className="text-2xl font-bold text-foreground">Create New Event</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Add a new event to the choir calendar
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Event Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-semibold">
              Event Title *
            </Label>
            <Input
              id="title"
              name="title"
              placeholder="e.g., Sunday Rehearsal"
              value={formData.title}
              onChange={handleInputChange}
              className="h-10 rounded-lg border-border/60"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-semibold">
              Description
            </Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Event details and notes..."
              value={formData.description}
              onChange={handleInputChange}
              className="min-h-20 rounded-lg border-border/60"
            />
          </div>

          {/* Location and Date */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-semibold">
                Location *
              </Label>
              <Input
                id="location"
                name="location"
                placeholder="e.g., Main Chapel"
                value={formData.location}
                onChange={handleInputChange}
                className="h-10 rounded-lg border-border/60"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-semibold">
                Date *
              </Label>
              <Input
                id="date"
                name="date"
                type="datetime-local"
                value={formData.date}
                onChange={handleInputChange}
                className="h-10 rounded-lg border-border/60"
                required
              />
            </div>
          </div>

          {/* Section and Organizer */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="section" className="text-sm font-semibold">
                Section *
              </Label>
              <Select value={formData.section} onValueChange={(value) => handleSelectChange("section", value)}>
                <SelectTrigger className="h-10 rounded-lg border-border/60">
                  <SelectValue placeholder="Select a section" />
                </SelectTrigger>
                <SelectContent>
                  {SECTIONS.map((sec) => (
                    <SelectItem key={sec} value={sec}>
                      {sec}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="organizer" className="text-sm font-semibold">
                Organizer
              </Label>
              <Input
                id="organizer"
                name="organizer"
                placeholder="e.g., John Smith"
                value={formData.organizer}
                onChange={handleInputChange}
                className="h-10 rounded-lg border-border/60"
              />
            </div>
          </div>

          {/* Attendance and Color Code */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="attendance" className="text-sm font-semibold">
                Expected Attendance
              </Label>
              <Input
                id="attendance"
                name="attendance"
                placeholder="e.g., 45 members"
                value={formData.attendance}
                onChange={handleInputChange}
                className="h-10 rounded-lg border-border/60"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="colorCode" className="text-sm font-semibold">
                Event Type/Color *
              </Label>
              <Select value={formData.colorCode} onValueChange={(value) => handleSelectChange("colorCode", value)}>
                <SelectTrigger className="h-10 rounded-lg border-border/60">
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent>
                  {COLOR_CODES.map((code) => (
                    <SelectItem key={code.value} value={code.value}>
                      <div className="flex items-center gap-2">
                        <span className={`h-3 w-3 rounded-full ${code.color}`} />
                        {code.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1 rounded-lg font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 rounded-lg font-semibold text-primary-foreground"
              style={{
                background: isSubmitting ? "var(--muted)" : "var(--gradient-primary)",
              }}
            >
              {isSubmitting ? "Creating..." : "Create Event"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}