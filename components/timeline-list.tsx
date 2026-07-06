import Link from "next/link";

export type TimelineEntry = {
  id: string;
  checkInDate: string;
  locked: boolean;
  photoCount: number;
  ratios: { shoulderToWaist: number | null; armToWaist: number | null } | null;
};

export function TimelineList({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
        <p className="text-sm text-neutral-500">No check-ins yet.</p>
        <Link
          href="/check-in/new"
          className="mt-3 inline-block text-sm font-medium underline"
        >
          Log your first check-in
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-neutral-200 dark:divide-neutral-800">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-center justify-between py-3">
          <div>
            <p className="text-sm font-medium">{entry.checkInDate}</p>
            <p className="text-xs text-neutral-500">
              {entry.photoCount} photo{entry.photoCount === 1 ? "" : "s"}
              {entry.ratios?.shoulderToWaist != null &&
                ` · Shoulder:Waist ${entry.ratios.shoulderToWaist}`}
            </p>
          </div>
          {entry.locked ? (
            <Link
              href="/settings/billing"
              className="text-xs font-medium text-neutral-400 underline"
            >
              Locked — upgrade
            </Link>
          ) : (
            <Link href={`/check-in/${entry.id}`} className="text-xs font-medium underline">
              View
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
