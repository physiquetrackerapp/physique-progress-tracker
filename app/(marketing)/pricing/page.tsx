import Link from "next/link";
import { TickRule } from "@/components/ui/tick-rule";
import { PLAN_DISPLAY } from "@/lib/stripe/plans";

export default function PricingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center px-6 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        One plan. Try it free for 14 days.
      </h1>
      <p className="mt-2 max-w-md text-foreground/65">
        Full access from day one, no card required. Subscribe whenever you&apos;re ready to
        keep your history going.
      </p>

      <div className="mt-12 w-full">
        <TickRule count={32} />
      </div>

      <div className="mt-8 grid w-full gap-6 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-6 text-left">
          <h2 className="font-display font-medium">{PLAN_DISPLAY.monthly.label}</h2>
          <p className="mt-1 font-mono text-2xl tabular-nums">{PLAN_DISPLAY.monthly.price}</p>
          <p className="mt-3 text-sm text-foreground/60">
            Full history, comparisons, and shareable progress cards.
          </p>
        </div>
        <div className="rounded-lg border border-accent bg-surface p-6 text-left">
          <h2 className="font-display font-medium">{PLAN_DISPLAY.annual.label}</h2>
          <p className="mt-1 font-mono text-2xl tabular-nums">{PLAN_DISPLAY.annual.price}</p>
          <p className="mt-3 text-sm text-foreground/60">Everything in monthly, at a discount.</p>
        </div>
      </div>

      <Link
        href="/signup"
        className="mt-10 rounded-md bg-accent px-6 py-3 text-sm font-medium text-accent-foreground"
      >
        Start your free trial
      </Link>
    </main>
  );
}
