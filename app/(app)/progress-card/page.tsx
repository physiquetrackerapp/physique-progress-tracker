import { createClient } from "@/lib/supabase/server";
import { getAccountStatus, hasFullAccess } from "@/lib/entitlements";
import { ProgressCardView } from "@/components/progress-card-view";

export default async function ProgressCardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const status = await getAccountStatus(supabase, user.id, user.created_at);

  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Share your progress</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Generate a before/after card to share on social media.
      </p>
      <div className="mt-8">
        <ProgressCardView hasAccess={hasFullAccess(status)} />
      </div>
    </div>
  );
}
