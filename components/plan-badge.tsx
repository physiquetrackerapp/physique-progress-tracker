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

  return (
    <Link
      href="/settings/billing"
      className="rounded-full border border-emphasis/30 bg-emphasis/10 px-2.5 py-1 font-mono text-xs font-medium text-emphasis"
    >
      Subscribe to unlock
    </Link>
  );
}
