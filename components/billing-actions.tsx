"use client";

import { useState } from "react";
import { PLAN_DISPLAY, type PlanKey } from "@/lib/stripe/plans";

export function UpgradeButtons() {
  const [loading, setLoading] = useState<PlanKey | null>(null);

  async function upgrade(plan: PlanKey) {
    setLoading(plan);
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const { url } = await res.json();
    if (url) window.location.assign(url);
    else setLoading(null);
  }

  return (
    <div className="flex gap-4">
      {(Object.keys(PLAN_DISPLAY) as PlanKey[]).map((plan) => (
        <button
          key={plan}
          onClick={() => upgrade(plan)}
          disabled={loading !== null}
          className="flex flex-col items-start rounded-lg border border-neutral-300 px-5 py-4 text-left hover:border-neutral-900 disabled:opacity-50 dark:border-neutral-700 dark:hover:border-white"
        >
          <span className="font-medium">{PLAN_DISPLAY[plan].label}</span>
          <span className="text-sm text-neutral-500">{PLAN_DISPLAY[plan].price}</span>
          {loading === plan && <span className="mt-1 text-xs">Redirecting…</span>}
        </button>
      ))}
    </div>
  );
}

export function ManageBillingButton() {
  const [loading, setLoading] = useState(false);

  async function manage() {
    setLoading(true);
    const res = await fetch("/api/stripe/portal", { method: "POST" });
    const { url } = await res.json();
    if (url) window.location.assign(url);
    else setLoading(false);
  }

  return (
    <button
      onClick={manage}
      disabled={loading}
      className="rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
    >
      {loading ? "Loading…" : "Manage billing"}
    </button>
  );
}
