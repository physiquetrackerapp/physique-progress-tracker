import type { SupabaseClient } from "@supabase/supabase-js";

export type AccountStatus = { access: "paid" } | { access: "locked" };

/** Server-enforced source of truth: a user may access the app only with an active subscription. */
export async function getAccountStatus(supabase: SupabaseClient, userId: string): Promise<AccountStatus> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", userId)
    .maybeSingle();

  const activeStatuses = ["active", "trialing"];
  if (data && activeStatuses.includes(data.status)) {
    return { access: "paid" };
  }
  return { access: "locked" };
}

export function hasFullAccess(status: AccountStatus): boolean {
  return status.access === "paid";
}
