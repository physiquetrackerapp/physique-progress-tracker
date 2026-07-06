import Link from "next/link";

export type TimelineEntry = {
  id: string;
  checkInDate: string;
  photoCount: number;
  ratios: { shoulderToWaist: number | null; armToWaist: number | null } | null;
};

export function TimelineList({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border p-8 text-center">
        <p className="text-sm text-foreground/60">No check-ins yet.</p>
        <Link
          href="/check-in/new"
          className="mt-3 inline-block text-sm font-medium text-accent underline"
        >
          Log your first check-in
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center justify-between py-3">
          <div>
            <p className="font-mono text-sm tabular-nums">{entry.checkInDate}</p>
            <p className="text-xs text-foreground/50">
              {entry.photoCount} photo{entry.photoCount === 1 ? "" : "s"}
              {entry.ratios?.shoulderToWaist != null &&
                ` · Shoulder:Waist ${entry.ratios.shoulderToWaist}`}
            </p>
          </div>
          <Link href={`/check-in/${entry.id}`} className="text-xs font-medium text-accent underline">
            View
          </Link>
        </li>
      ))}
    </ul>
  );
}
