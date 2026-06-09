import { supabase } from "@/integrations/supabase/client";

export type AnnouncementCategory =
  | "Rehearsal"
  | "Service"
  | "Concert"
  | "Ministry"
  | "Competition"
  | "Notice";

export type AnnouncementRow = {
  id: string;
  title: string;
  category: AnnouncementCategory;
  event_date: string;
  description: string;
  author: string;
  priority: "low" | "normal" | "high";
  pinned: boolean;
  featured: boolean;
  published: boolean;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type AnnouncementInput = {
  id?: string;
  title: string;
  category: AnnouncementCategory;
  event_date: string;
  description: string;
  author: string;
  priority: "low" | "normal" | "high";
  pinned: boolean;
  featured: boolean;
  published: boolean;
  image_url: string | null;
};

const BUCKET = "announcement-images";
const SIGNED_TTL = 60 * 60 * 24 * 365 * 10; // 10 years

export async function fetchPublishedAnnouncements(): Promise<AnnouncementRow[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("published", true)
    .order("event_date", { ascending: true });
  if (error) throw error;
  return (data ?? []) as AnnouncementRow[];
}

export async function fetchAllAnnouncements(): Promise<AnnouncementRow[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as AnnouncementRow[];
}

export async function upsertAnnouncement(input: AnnouncementInput): Promise<AnnouncementRow> {
  if (input.id) {
    const { id, ...rest } = input;
    const { data, error } = await supabase
      .from("announcements")
      .update(rest)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as AnnouncementRow;
  }
  const { data, error } = await supabase
    .from("announcements")
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as AnnouncementRow;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) throw error;
}

export async function setPublished(id: string, published: boolean): Promise<void> {
  const { error } = await supabase.from("announcements").update({ published }).eq("id", id);
  if (error) throw error;
}

export async function uploadAnnouncementImage(file: File): Promise<string> {
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  const { data, error: signErr } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_TTL);
  if (signErr || !data?.signedUrl) throw signErr ?? new Error("Failed to sign image URL");
  return data.signedUrl;
}
