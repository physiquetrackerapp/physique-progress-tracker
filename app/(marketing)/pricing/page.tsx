import Link from "next/link";
import { PLAN_DISPLAY } from "@/lib/stripe/plans";

const FEATURES = [
  "Unlimited check-ins and photo history",
  "Automatic shoulder:waist, arm:waist, and chest:waist ratios",
  "Side-by-side comparisons between any two check-ins",
  "Trend charts across your entire history",
  "Shareable, watermarked before/after progress cards",
];

const FAQ = [
  {
    q: "Is there a free trial?",
    a: "No — a subscription is required to create check-ins or view your progress.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes, from the Billing page. You'll keep access until the end of your current billing period.",
  },
  {
    q: "Is my data private?",
    a: "Your photos and measurements are stored privately and are never shown to anyone unless you export and share a progress card yourself.",
  },
];

export default function PricingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center px-6 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        One plan. Everything included.
      </h1>
      <p className="mt-2 max-w-md text-foreground/65">
        A subscription is required to use Physique Tracker — no free tier, no limits once
        you&apos;re in.
      </p>

      <div className="mt-10 grid w-full gap-6 sm:grid-cols-2">
        <div className="glass glass-interactive rounded-2xl p-6 text-left">
          <h2 className="font-display font-medium">{PLAN_DISPLAY.monthly.label}</h2>
          <p className="mt-1 font-mono text-2xl tabular-nums">{PLAN_DISPLAY.monthly.price}</p>
        </div>
        <div className="glass glass-interactive relative rounded-2xl p-6 text-left">
          <span className="gradient-accent absolute -top-2.5 right-5 rounded-full px-2.5 py-0.5 font-mono text-[10px] text-accent-foreground">
            BEST VALUE
          </span>
          <h2 className="font-display font-medium">{PLAN_DISPLAY.annual.label}</h2>
          <p className="mt-1 font-mono text-2xl tabular-nums">{PLAN_DISPLAY.annual.price}</p>
        </div>
      </div>

      <div className="glass mt-8 w-full rounded-2xl p-6 text-left">
        <h3 className="font-mono text-xs uppercase tracking-wide text-foreground/50">
          Included in every plan
        </h3>
        <ul className="mt-4 flex flex-col gap-3">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm">
              <span className="mt-0.5 text-accent">＋</span>
              <span className="text-foreground/75">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/signup"
        className="gradient-accent mt-10 inline-block rounded-full px-7 py-3 text-sm font-medium text-accent-foreground shadow-[0_4px_16px_rgba(168,118,62,0.35)] transition-transform hover:scale-[1.03]"
      >
        Subscribe now
      </Link>

      <div className="mt-16 w-full text-left">
        <h3 className="font-mono text-xs uppercase tracking-wide text-foreground/50">FAQ</h3>
        <div className="mt-4 flex flex-col divide-y divide-border">
          {FAQ.map((item) => (
            <div key={item.q} className="py-4">
              <p className="font-medium">{item.q}</p>
              <p className="mt-1 text-sm text-foreground/60">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
