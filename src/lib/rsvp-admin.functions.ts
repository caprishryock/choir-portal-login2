import { createServerFn } from "@tanstack/react-start";

export const getRsvpCountsByTitle = createServerFn({ method: "GET" }).handler(
  async () => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("rsvps")
      .select("event_title")
      .eq("attending", true);
    if (error) {
      console.error("getRsvpCountsByTitle error:", error);
      throw new Error("Failed to load RSVP counts");
    }
    const counts: Record<string, number> = {};
    for (const row of data ?? []) {
      const key = (row.event_title ?? "").trim().toLowerCase();
      if (!key) continue;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  },
);

export const getRsvpAttendeesByTitle = createServerFn({ method: "POST" })
  .inputValidator((data: { title: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("rsvps")
      .select("first_name,last_name,campus,notes,created_at")
      .eq("attending", true)
      .ilike("event_title", data.title.trim())
      .order("created_at", { ascending: false });
    if (error) {
      console.error("getRsvpAttendeesByTitle error:", error);
      throw new Error("Failed to load attendees");
    }
    return rows ?? [];
  });
