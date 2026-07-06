import type { SupabaseClient } from "@supabase/supabase-js";

export const FREE_TIER_MAX_CHECKINS = 4;
export const FREE_TIER_MAX_DAYS = 60;

export type Plan = "free" | "paid";

/** Server-enforced source of truth for whether a user currently has an active paid plan. */
export async function getUserPlan(supabase: SupabaseClient, userId: string): Promise<Plan> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  const activeStatuses = ["active", "trialing"];
  if (data && activeStatuses.includes(data.status)) {
    return "paid";
  }
  return "free";
}

/**
 * Given all of a user's check-in ids ordered newest-first, returns the set of
 * ids visible on the free tier: the most recent N, further capped by age.
 * Paid users see everything, so callers should only consult this for free-plan users.
 */
export function freeVisibleCheckInIds(
  checkInsNewestFirst: { id: string; checkInDate: string }[]
): Set<string> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - FREE_TIER_MAX_DAYS);

  const visible = checkInsNewestFirst
    .slice(0, FREE_TIER_MAX_CHECKINS)
    .filter((c) => new Date(c.checkInDate) >= cutoff);

  return new Set(visible.map((c) => c.id));
}

/** Throws-free guard: returns true if a free-plan user may access this specific check-in. */
export function canFreeUserAccessCheckIn(
  checkInId: string,
  allCheckInsNewestFirst: { id: string; checkInDate: string }[]
): boolean {
  return freeVisibleCheckInIds(allCheckInsNewestFirst).has(checkInId);
}
