"use client";

import { useEffect, useState } from "react";

type ListEntry = {
  id: string;
  checkInDate: string;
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

function delta(a: number | null | undefined, b: number | null | undefined) {
  if (a == null || b == null) return null;
  return Math.round((b - a) * 100) / 100;
}

export function CompareView() {
  const [entries, setEntries] = useState<ListEntry[]>([]);
  const [locked, setLocked] = useState(false);
  const [idA, setIdA] = useState<string>("");
  const [idB, setIdB] = useState<string>("");
  const [detailA, setDetailA] = useState<Detail | null>(null);
  const [detailB, setDetailB] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/check-ins")
      .then((r) => r.json())
      .then((data) => {
        const checkIns: ListEntry[] = data.checkIns;
        setEntries(checkIns);
        setLocked(data.accountStatus?.access === "locked");
        if (checkIns.length >= 2) {
          setIdA(checkIns[checkIns.length - 1].id);
          setIdB(checkIns[0].id);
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

  if (locked) {
    return (
      <p className="text-sm text-foreground/60">
        Your trial has ended.{" "}
        <a href="/settings/billing" className="text-accent underline">
          Subscribe
        </a>{" "}
        to compare your progress.
      </p>
    );
  }

  if (entries.length < 2) {
    return (
      <p className="text-sm text-foreground/60">
        Log at least two check-ins to compare your progress.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex gap-4">
        <select
          value={idA}
          onChange={(e) => setIdA(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
        <span className="self-center text-sm text-foreground/50">vs</span>
        <select
          value={idB}
          onChange={(e) => setIdB(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-emphasis">{error}</p>}

      {detailA && detailB && (
        <>
          <div className="relative grid grid-cols-2">
            {[detailA, detailB].map((d, i) => (
              <div
                key={d.id}
                className={`relative aspect-[3/4] overflow-hidden ${
                  i === 0 ? "rounded-l-lg" : "rounded-r-lg border-l border-border"
                }`}
              >
                {d.photos[0]?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={d.photos[0].url}
                    alt={d.checkInDate}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-surface text-xs text-foreground/40">
                    No photo
                  </div>
                )}
                <span className="absolute bottom-0 left-0 right-0 bg-black/65 px-3 py-2 font-mono text-xs text-white">
                  {d.checkInDate}
                </span>
              </div>
            ))}
            <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background font-mono text-xs text-accent">
              →
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {Object.entries(METRIC_LABELS).map(([key, label]) => {
              const a = detailA.measurements?.[key];
              const b = detailB.measurements?.[key];
              const d = delta(a, b);
              if (a == null && b == null) return null;
              return (
                <div key={key} className="rounded-lg border border-border bg-surface p-3">
                  <p className="text-xs text-foreground/50">{label}</p>
                  <p className="mt-1 font-mono text-sm tabular-nums text-foreground/70">
                    {a ?? "—"} → {b ?? "—"}
                  </p>
                  {d != null && (
                    <p className="mt-1 font-mono text-lg font-bold tabular-nums text-accent">
                      {d > 0 ? "↑" : d < 0 ? "↓" : "–"} {Math.abs(d)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
