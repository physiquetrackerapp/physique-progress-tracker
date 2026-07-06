import Link from "next/link";
import { PLAN_DISPLAY } from "@/lib/stripe/plans";

export default function PricingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center px-6 py-24 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">Simple pricing</h1>
      <p className="mt-2 text-neutral-500">Free to start. Upgrade whenever you want full history.</p>

      <div className="mt-10 grid w-full gap-6 sm:grid-cols-3">
        <div className="rounded-lg border border-neutral-300 p-6 text-left dark:border-neutral-700">
          <h2 className="font-medium">Free</h2>
          <p className="mt-1 text-2xl font-semibold">$0</p>
          <p className="mt-3 text-sm text-neutral-500">
            Last 4 check-ins (within 60 days), ratios, and trend chart.
          </p>
        </div>
        <div className="rounded-lg border border-neutral-300 p-6 text-left dark:border-neutral-700">
          <h2 className="font-medium">{PLAN_DISPLAY.monthly.label}</h2>
          <p className="mt-1 text-2xl font-semibold">{PLAN_DISPLAY.monthly.price}</p>
          <p className="mt-3 text-sm text-neutral-500">
            Unlimited history, comparisons, and shareable progress cards.
          </p>
        </div>
        <div className="rounded-lg border border-neutral-300 p-6 text-left dark:border-neutral-700">
          <h2 className="font-medium">{PLAN_DISPLAY.annual.label}</h2>
          <p className="mt-1 text-2xl font-semibold">{PLAN_DISPLAY.annual.price}</p>
          <p className="mt-3 text-sm text-neutral-500">Everything in monthly, at a discount.</p>
        </div>
      </div>

      <Link
        href="/signup"
        className="mt-10 rounded-md bg-neutral-900 px-6 py-3 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
      >
        Get started free
      </Link>
    </main>
  );
}
