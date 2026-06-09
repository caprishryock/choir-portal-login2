import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const InputSchema = z.object({
  memberId: z.string().uuid(),
  serviceSlug: z.string().min(1).max(100),
  serviceTitle: z.string().min(1).max(200),
});

export const recordAttendance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row, error } = await supabase
      .from("attendance")
      .insert({
        member_id: data.memberId,
        service_slug: data.serviceSlug,
        service_title: data.serviceTitle,
        scanned_by: userId,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { ok: true, id: row.id };
  });
