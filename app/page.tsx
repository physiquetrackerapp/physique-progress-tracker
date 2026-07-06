import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
        See your physique progress, not just your workouts.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-neutral-500">
        Log your photos and measurements every week. Watch your ratios, your trend lines, and your
        actual transformation — not just another spreadsheet.
      </p>
      <div className="mt-10 flex gap-4">
        <Link
          href="/signup"
          className="rounded-md bg-neutral-900 px-6 py-3 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Start tracking free
        </Link>
        <Link
          href="/pricing"
          className="rounded-md border border-neutral-300 px-6 py-3 text-sm font-medium dark:border-neutral-700"
        >
          See pricing
        </Link>
      </div>
    </main>
  );
}
