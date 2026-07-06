import { createClient } from "@/lib/supabase/server";
import { getAccountStatus } from "@/lib/entitlements";
import { UpgradeButtons, ManageBillingButton } from "@/components/billing-actions";

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const status = await getAccountStatus(supabase, user.id, user.created_at);

  return (
    <div className="mx-auto w-full max-w-lg">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Billing</h1>

      {status.access === "paid" ? (
        <div className="mt-8 flex flex-col gap-4">
          <p className="text-sm text-foreground/65">
            You&apos;re subscribed, with full history, comparisons, and shareable exports.
          </p>
          <ManageBillingButton />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          <p className="text-sm text-foreground/65">
            {status.access === "trial"
              ? `You have ${status.daysRemaining} day${status.daysRemaining === 1 ? "" : "s"} left in your free trial with full access. Subscribe to keep it going after your trial ends.`
              : "Your free trial has ended. Subscribe to keep logging and viewing your progress."}
          </p>
          <UpgradeButtons />
        </div>
      )}
    </div>
  );
}
