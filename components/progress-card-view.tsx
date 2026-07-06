"use client";

import { useEffect, useState } from "react";

type ListEntry = { id: string; checkInDate: string; locked: boolean };

export function ProgressCardView({ plan }: { plan: "free" | "paid" }) {
  const [entries, setEntries] = useState<ListEntry[]>([]);
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");

  useEffect(() => {
    fetch("/api/check-ins")
      .then((r) => r.json())
      .then((data) => {
        const unlocked: ListEntry[] = data.checkIns.filter((c: ListEntry) => !c.locked);
        setEntries(unlocked);
        if (unlocked.length >= 2) {
          setBefore(unlocked[unlocked.length - 1].id);
          setAfter(unlocked[0].id);
        }
      });
  }, []);

  if (plan !== "paid") {
    return (
      <p className="text-sm text-neutral-500">
        Shareable progress-card exports are a paid feature.{" "}
        <a href="/settings/billing" className="underline">
          Upgrade to unlock
        </a>
        .
      </p>
    );
  }

  if (entries.length < 2) {
    return (
      <p className="text-sm text-neutral-500">
        Log at least two check-ins to generate a progress card.
      </p>
    );
  }

  const imageUrl = `/api/og/progress-card?before=${before}&after=${after}`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-4">
        <select
          value={before}
          onChange={(e) => setBefore(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
        <span className="self-center text-sm text-neutral-500">→</span>
        <select
          value={after}
          onChange={(e) => setAfter(e.target.value)}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
      </div>

      {before && after && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="Progress card" className="w-full rounded-lg" />
          <a
            href={imageUrl}
            download="progress-card.png"
            className="w-fit rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
          >
            Download
          </a>
        </>
      )}
    </div>
  );
}
