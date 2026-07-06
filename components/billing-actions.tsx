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
          className="glass glass-interactive flex flex-col items-start rounded-2xl px-6 py-5 text-left disabled:opacity-50"
        >
          <span className="font-medium">{PLAN_DISPLAY[plan].label}</span>
          <span className="font-mono text-sm text-foreground/60">{PLAN_DISPLAY[plan].price}</span>
          {loading === plan && <span className="mt-1 text-xs text-accent">Redirecting…</span>}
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
      className="gradient-accent w-fit rounded-full px-6 py-3 text-sm font-medium text-accent-foreground shadow-[0_4px_16px_rgba(168,118,62,0.35)] transition-transform hover:scale-[1.03] disabled:opacity-50 disabled:hover:scale-100"
    >
      {loading ? "Loading…" : "Manage billing"}
    </button>
  );
}
