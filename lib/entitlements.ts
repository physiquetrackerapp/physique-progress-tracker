import type { SupabaseClient } from "@supabase/supabase-js";

export const TRIAL_DAYS = 14;

export type AccountStatus =
  | { access: "paid" }
  | { access: "trial"; daysRemaining: number }
  | { access: "locked" };

/**
 * Server-enforced source of truth for what a user may currently access:
 * an active paid subscription, an active trial (with days remaining), or
 * locked out (trial expired, no subscription). There is no partial/free
 * tier — trial access is full access, time-boxed from account creation.
 */
export async function getAccountStatus(
  supabase: SupabaseClient,
  userId: string,
  accountCreatedAt: string
): Promise<AccountStatus> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  const activeStatuses = ["active", "trialing"];
  if (data && activeStatuses.includes(data.status)) {
    return { access: "paid" };
  }

  const daysSinceSignup =
    (Date.now() - new Date(accountCreatedAt).getTime()) / (1000 * 60 * 60 * 24);
  const daysRemaining = Math.ceil(TRIAL_DAYS - daysSinceSignup);

  if (daysRemaining > 0) {
    return { access: "trial", daysRemaining };
  }
  return { access: "locked" };
}

export function hasFullAccess(status: AccountStatus): boolean {
  return status.access === "paid" || status.access === "trial";
}
