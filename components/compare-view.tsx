"use client";

import { useEffect, useState } from "react";

type ListEntry = {
  id: string;
  checkInDate: string;
  locked: boolean;
};

type Detail = {
  id: string;
  checkInDate: string;
  measurements: Record<string, number | null> | null;
  ratios: { shoulderToWaist: number | null; armToWaist: number | null; chestToWaist: number | null } | null;
  photos: { id: string; angle: string | null; url: string | null }[];
};

const METRIC_LABELS: Record<string, string> = {
  weight_kg: "Weight (kg)",
  waist_cm: "Waist (cm)",
  chest_cm: "Chest (cm)",
  shoulders_cm: "Shoulders (cm)",
  left_arm_cm: "Left arm (cm)",
  right_arm_cm: "Right arm (cm)",
};

function formatDelta(a: number | null | undefined, b: number | null | undefined) {
  if (a == null || b == null) return null;
  const delta = Math.round((b - a) * 100) / 100;
  const sign = delta > 0 ? "+" : "";
  return `${sign}${delta}`;
}

export function CompareView() {
  const [entries, setEntries] = useState<ListEntry[]>([]);
  const [idA, setIdA] = useState<string>("");
  const [idB, setIdB] = useState<string>("");
  const [detailA, setDetailA] = useState<Detail | null>(null);
  const [detailB, setDetailB] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/check-ins")
      .then((r) => r.json())
      .then((data) => {
        const unlocked: ListEntry[] = data.checkIns.filter((c: ListEntry) => !c.locked);
        setEntries(unlocked);
        if (unlocked.length >= 2) {
          setIdA(unlocked[unlocked.length - 1].id);
          setIdB(unlocked[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!idA) return;
    fetch(`/api/check-ins/${idA}`).then((r) => r.json()).then(setDetailA);
  }, [idA]);

  useEffect(() => {
    if (!idB) return;
    fetch(`/api/check-ins/${idB}`).then((r) => r.json()).then((data) => {
      if (data.error) setError(data.error);
      else setDetailB(data);
    });
  }, [idB]);

  if (entries.length < 2) {
    return (
      <p className="text-sm text-neutral-500">
        Log at least two check-ins to compare your progress.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-4">
        <select
          value={idA}
          onChange={(e) => setIdA(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
        <span className="self-center text-sm text-neutral-500">vs</span>
        <select
          value={idB}
          onChange={(e) => setIdB(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {detailA && detailB && (
        <>
          <div className="grid grid-cols-2 gap-6">
            {[detailA, detailB].map((d) => (
              <div key={d.id} className="flex flex-col gap-2">
                <p className="text-sm font-medium">{d.checkInDate}</p>
                {d.photos[0]?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={d.photos[0].url}
                    alt={d.checkInDate}
                    className="aspect-square w-full rounded-md object-cover"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center rounded-md bg-neutral-100 text-xs text-neutral-400 dark:bg-neutral-900">
                    No photo
                  </div>
                )}
              </div>
            ))}
          </div>

          <table className="w-full text-sm">
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {Object.entries(METRIC_LABELS).map(([key, label]) => {
                const a = detailA.measurements?.[key];
                const b = detailB.measurements?.[key];
                const delta = formatDelta(a, b);
                if (a == null && b == null) return null;
                return (
                  <tr key={key}>
                    <td className="py-2 text-neutral-500">{label}</td>
                    <td className="py-2">{a ?? "—"}</td>
                    <td className="py-2">{b ?? "—"}</td>
                    <td className="py-2 font-medium">{delta ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
