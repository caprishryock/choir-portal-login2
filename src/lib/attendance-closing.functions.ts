import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const InputSchema = z.object({
  serviceSlug: z.string().min(1).max(100),
  memberIds: z.array(z.string().uuid()),
});

/**
 * Mark all provided members as "Absent" for a given service.
 * Called when a service ends and there are members with no attendance status recorded.
 */
export const markAbsentForService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    
    if (data.memberIds.length === 0) {
      return { ok: true, marked: 0 };
    }

    // Insert absent records for all provided members
    const { data: rows, error } = await supabase
      .from("attendance")
      .insert(
        data.memberIds.map((memberId) => ({
          member_id: memberId,
          service_slug: data.serviceSlug,
          status: "Absent",
          marked_by: userId,
          marked_at: new Date().toISOString(),
        }))
      )
      .select("id");

    if (error) throw new Error(error.message);
    
    return { ok: true, marked: rows?.length ?? 0 };
  });
