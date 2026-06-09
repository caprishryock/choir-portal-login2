import { useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Mic, Paperclip, Send, Smile, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "sonner";

const EMOJIS = [
  "😀","😃","😄","😁","😆","😅","🤣","😂",
  "🙂","😉","😊","😍","😘","😎","🤔","😴",
  "🙏","👍","👎","👏","🙌","💪","🔥","✨",
  "⭐","🎉","🎶","🎵","❤️","🧡","💛","💚",
  "💙","💜","🖤","✅","❌","💯","🕊️","☕",
];

const MAX_BYTES = 5 * 1024 * 1024;

export function MessageComposer({
  onSend,
}: {
  onSend: (payload: { text: string; imageUrl?: string }) => void;
}) {
  const [value, setValue] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const clearImage = () => {
    setImageDataUrl(null);
    setImageName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submit = () => {
    const text = value.trim();
    if (!text && !imageDataUrl) return;
    onSend({ text, imageUrl: imageDataUrl ?? undefined });
    setValue("");
    clearImage();
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error("Image must be under 5 MB");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(typeof reader.result === "string" ? reader.result : null);
      setImageName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const insertEmoji = (emoji: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      setValue((v) => v + emoji);
      setEmojiOpen(false);
      return;
    }
    const start = ta.selectionStart ?? value.length;
    const end = ta.selectionEnd ?? value.length;
    const next = value.slice(0, start) + emoji + value.slice(end);
    setValue(next);
    setEmojiOpen(false);
    requestAnimationFrame(() => {
      ta.focus();
      const caret = start + emoji.length;
      ta.setSelectionRange(caret, caret);
    });
  };

  const soon = () => toast.info("Coming soon");
  const hasContent = !!value.trim() || !!imageDataUrl;

  return (
    <div className="sticky bottom-0 border-t border-border/60 bg-background/95 backdrop-blur-xl">
      {imageDataUrl && (
        <div className="flex items-center gap-3 px-3 pt-3">
          <div className="relative">
            <img
              src={imageDataUrl}
              alt={imageName ?? "Selected image"}
              className="h-16 w-16 rounded-lg object-cover ring-1 ring-border"
            />
            <button
              type="button"
              onClick={clearImage}
              aria-label="Remove image"
              className="absolute -right-1.5 -top-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-foreground text-background shadow"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <span className="truncate text-xs text-muted-foreground">{imageName}</span>
        </div>
      )}

      <div className="flex items-end gap-2 p-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onFileChange}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Attach image"
          onClick={() => fileInputRef.current?.click()}
        >
          <Paperclip className="h-5 w-5" />
        </Button>

        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="ghost" size="icon" aria-label="Insert emoji">
              <Smile className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" side="top" className="w-auto p-2">
            <div className="grid grid-cols-8 gap-1">
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => insertEmoji(e)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-lg hover:bg-accent"
                  aria-label={`Insert ${e}`}
                >
                  {e}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKey}
          placeholder="Type a message"
          aria-label="Message"
          rows={1}
          className="max-h-32 min-h-10 flex-1 resize-none rounded-2xl border-border/60 bg-muted/40 px-4 py-2.5"
        />
        {hasContent ? (
          <button
            type="button"
            onClick={submit}
            aria-label="Send message"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-all hover:scale-105 active:scale-95"
            style={{ background: "var(--chat-gradient)", boxShadow: "var(--chat-glow)" }}
          >
            <Send className="h-4 w-4" />
          </button>
        ) : (
          <Button type="button" variant="ghost" size="icon" aria-label="Record voice note" onClick={soon}>
            <Mic className="h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
