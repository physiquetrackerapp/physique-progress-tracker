import { CompareView } from "@/components/compare-view";

export default function ComparePage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Compare</h1>
      <p className="mt-1 text-sm text-foreground/60">
        Pick two check-ins to see your progress side by side.
      </p>
      <div className="mt-8">
        <CompareView />
      </div>
    </div>
  );
}
