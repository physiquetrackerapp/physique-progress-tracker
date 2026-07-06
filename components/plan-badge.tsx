import Link from "next/link";

export function PlanBadge({ plan }: { plan: "free" | "paid" }) {
  if (plan === "paid") {
    return (
      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400">
        Paid plan
      </span>
    );
  }
  return (
    <Link
      href="/settings/billing"
      className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
    >
      Free plan — upgrade for full history
    </Link>
  );
}
