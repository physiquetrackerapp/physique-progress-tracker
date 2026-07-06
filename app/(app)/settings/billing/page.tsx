import { createClient } from "@/lib/supabase/server";
import { getAccountStatus } from "@/lib/entitlements";
import { UpgradeButtons, ManageBillingButton } from "@/components/billing-actions";

export default async function BillingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const status = await getAccountStatus(supabase, user.id);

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
            Subscribe to unlock check-ins, comparisons, and shareable progress cards.
          </p>
          <UpgradeButtons />
        </div>
      )}
    </div>
  );
}
