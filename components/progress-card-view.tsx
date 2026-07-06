"use client";

import { useEffect, useState } from "react";

type ListEntry = { id: string; checkInDate: string };

export function ProgressCardView({ hasAccess }: { hasAccess: boolean }) {
  const [entries, setEntries] = useState<ListEntry[]>([]);
  const [before, setBefore] = useState("");
  const [after, setAfter] = useState("");

  useEffect(() => {
    if (!hasAccess) return;
    fetch("/api/check-ins")
      .then((r) => r.json())
      .then((data) => {
        const checkIns: ListEntry[] = data.checkIns;
        setEntries(checkIns);
        if (checkIns.length >= 2) {
          setBefore(checkIns[checkIns.length - 1].id);
          setAfter(checkIns[0].id);
        }
      });
  }, [hasAccess]);

  if (!hasAccess) {
    return (
      <p className="text-sm text-foreground/60">
        <a href="/settings/billing" className="text-accent underline">
          Subscribe
        </a>{" "}
        to export a progress card.
      </p>
    );
  }

  if (entries.length < 2) {
    return (
      <p className="text-sm text-foreground/60">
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
          className="rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm"
        >
          {entries.map((e) => (
            <option key={e.id} value={e.id}>
              {e.checkInDate}
            </option>
          ))}
        </select>
        <span className="self-center text-sm text-foreground/50">→</span>
        <select
          value={after}
          onChange={(e) => setAfter(e.target.value)}
          className="rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm"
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
          <img src={imageUrl} alt="Progress card" className="glass w-full rounded-2xl p-2" />
          <a
            href={imageUrl}
            download="progress-card.png"
            className="gradient-accent w-fit rounded-full px-6 py-3 text-sm font-medium text-accent-foreground shadow-[0_4px_16px_rgba(168,118,62,0.35)] transition-transform hover:scale-[1.03]"
          >
            Download
          </a>
        </>
      )}
    </div>
  );
}
