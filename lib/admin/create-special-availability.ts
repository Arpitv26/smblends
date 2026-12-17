import "server-only";

import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export type CreateSpecialAvailabilityInput = {
  date: string;
  endTime: string;
  label: string | null;
  replaceExisting: boolean;
  slotMinutes: number;
  startTime: string;
};

export type CreateSpecialAvailabilityResult =
  | {
      ok: true;
    }
  | {
      message: string;
      ok: false;
      reason: "database_error" | "replace_failed";
    };

type InsertedRow = {
  id: string;
};

export async function createSpecialAvailability({
  date,
  endTime,
  label,
  replaceExisting,
  slotMinutes,
  startTime
}: CreateSpecialAvailabilityInput): Promise<CreateSpecialAvailabilityResult> {
  const supabase = createServiceRoleSupabaseClient();
  const { data, error } = await supabase
    .from("special_availability")
    .insert({
      date,
      end_time: endTime,
      label,
      slot_minutes: slotMinutes,
      start_time: startTime
    })
    .select("id")
    .single<InsertedRow>();

  if (error) {
    console.error("Failed to create special availability.", error);

    return {
      message: "Unable to add special availability right now.",
      ok: false,
      reason: "database_error"
    };
  }

  if (!replaceExisting) {
    return { ok: true };
  }

  // Insert before deleting so a failure never leaves the date without hours.
  const { error: deleteError } = await supabase
    .from("special_availability")
    .delete()
    .eq("date", date)
    .neq("id", data.id);

  if (deleteError) {
    console.error("Failed to replace special availability.", deleteError);

    return {
      message:
        "The new hours were saved, but the old hours for this date could not be removed. Delete them from the list below.",
      ok: false,
      reason: "replace_failed"
    };
  }

  return { ok: true };
}
