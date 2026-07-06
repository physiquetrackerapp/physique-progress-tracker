import Link from "next/link";
import { TickRule } from "@/components/ui/tick-rule";
import { Stat } from "@/components/ui/stat";

const FEATURES = [
  {
    label: "Log",
    title: "A photo and a few numbers, once a week",
    body: "Weight, waist, chest, shoulders, arms — whatever you want to track. Takes under a minute.",
  },
  {
    label: "Measure",
    title: "Ratios computed automatically",
    body: "Shoulder-to-waist, arm-to-waist, chest-to-waist — the numbers that actually show a changing physique.",
  },
  {
    label: "Compare",
    title: "Any two check-ins, side by side",
    body: "See the real delta between any two dates, plus a trend line across every check-in you've logged.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-lg font-semibold tracking-tight">
          Physique Tracker
        </span>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/pricing" className="hover:text-accent">
            Pricing
          </Link>
          <Link href="/login" className="hover:text-accent">
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-accent px-4 py-2 font-medium text-accent-foreground"
          >
            Start free trial
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 px-6 pb-16 pt-8 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
              Watch your body change, not just your gym log.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-foreground/70">
              Log a photo and a few measurements each week. Physique Tracker turns them into a
              real record — trends, ratios, and side-by-side comparisons you can actually see.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/signup"
                className="rounded-md bg-accent px-6 py-3 text-sm font-medium text-accent-foreground"
              >
                Start your free trial
              </Link>
              <Link
                href="/pricing"
                className="rounded-md border border-border px-6 py-3 text-sm font-medium"
              >
                See pricing
              </Link>
            </div>
            <p className="mt-3 text-xs text-foreground/50">
              14 days full access. No card required.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6">
            <p className="font-mono text-xs uppercase tracking-wide text-foreground/45">
              Shoulder:Waist · 12 weeks
            </p>
            <Stat label="Change" value="+0.16" tone="accent" />
            <div className="mt-6 grid grid-cols-2 gap-4">
              {[
                { tag: "Week 1", waist: "84.0 cm", ratio: "1.42" },
                { tag: "Week 12", waist: "80.8 cm", ratio: "1.58" },
              ].map((snap) => (
                <div
                  key={snap.tag}
                  className="flex flex-col overflow-hidden rounded-lg border border-border bg-background"
                >
                  <div className="flex aspect-[3/4] w-full items-center justify-center bg-gradient-to-b from-border/50 to-border/10">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-12 w-12 text-foreground/20"
                      fill="currentColor"
                    >
                      <path d="M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm0 10c4.4 0 8 2.7 8 6v2H4v-2c0-3.3 3.6-6 8-6Z" />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-0.5 px-3 py-2 font-mono text-[11px]">
                    <span className="text-foreground/50">{snap.tag}</span>
                    <span className="tabular-nums">{snap.waist}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="mx-auto w-full max-w-6xl px-6">
          <TickRule count={64} />
        </div>

        <section className="border-t border-border bg-surface">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-6 py-16 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.label}>
                <span className="font-mono text-xs uppercase tracking-wide text-accent">
                  {f.label}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-foreground/65">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 py-20 text-center">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Start today. See the first real comparison in a week.
          </h2>
          <Link
            href="/signup"
            className="mt-6 inline-block rounded-md bg-accent px-6 py-3 text-sm font-medium text-accent-foreground"
          >
            Start your free trial
          </Link>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-8 text-xs text-foreground/50">
          <span>Physique Tracker</span>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-accent">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-accent">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
