import Link from "next/link";
import type { AccountStatus } from "@/lib/entitlements";

export function PlanBadge({ status }: { status: AccountStatus }) {
  if (status.access === "paid") {
    return (
      <span className="rounded-full border border-positive/30 bg-positive/10 px-2.5 py-1 font-mono text-xs font-medium text-positive">
        Subscribed
      </span>
    );
  }

  if (status.access === "trial") {
    return (
      <Link
        href="/settings/billing"
        className="rounded-full border border-border bg-surface px-2.5 py-1 font-mono text-xs font-medium text-foreground/70 hover:border-accent hover:text-accent"
      >
        {status.daysRemaining} day{status.daysRemaining === 1 ? "" : "s"} left in trial
      </Link>
    );
  }

  return (
    <Link
      href="/settings/billing"
      className="rounded-full border border-emphasis/30 bg-emphasis/10 px-2.5 py-1 font-mono text-xs font-medium text-emphasis"
    >
      Trial ended — subscribe
    </Link>
  );
}
