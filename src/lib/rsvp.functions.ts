import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const RsvpSchema = z.object({
  eventTitle: z.string().min(1).max(200),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  attending: z.boolean(),
  campus: z.string().min(1).max(200),
  notes: z.string().max(2000).optional(),
});

export const submitRsvp = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => RsvpSchema.parse(data))
  .handler(async ({ data }) => {
    const { error, data: row } = await supabaseAdmin
      .from("rsvps")
      .insert({
        event_title: data.eventTitle,
        first_name: data.firstName,
        last_name: data.lastName,
        attending: data.attending,
        campus: data.campus,
        notes: data.notes ?? null,
      })
      .select("id")
      .single();

    if (error) {
      console.error("submitRsvp error:", error);
      throw new Error("Failed to save RSVP");
    }

    return { ok: true, id: row.id };
  });
