import { createClient } from "@/lib/supabase/server";
import { getUserPlan } from "@/lib/entitlements";
import { UpgradeButtons, ManageBillingButton } from "@/components/billing-actions";

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const plan = await getUserPlan(supabase, user.id);

  return (
    <div className="mx-auto w-full max-w-lg">
      <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>

      {plan === "paid" ? (
        <div className="mt-8 flex flex-col gap-4">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            You&apos;re on a paid plan with full history, comparisons, and shareable exports.
          </p>
          <ManageBillingButton />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Free plan: your last 4 check-ins (within 60 days) are visible. Upgrade for unlimited
            history, comparisons, and the shareable progress-card export.
          </p>
          <UpgradeButtons />
        </div>
      )}
    </div>
  );
}
