"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signUp } from "../actions";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState(signUp, undefined);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-6 py-12">
      <Link href="/" className="font-display text-sm font-semibold tracking-tight">
        Physique Tracker
      </Link>
      <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight">
        Create your account
      </h1>
      <p className="mt-1 text-sm text-foreground/60">
        A subscription is required to log check-ins and view your progress.
      </p>

      <form action={formAction} className="glass mt-8 flex flex-col gap-4 rounded-2xl p-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <p className="text-xs text-foreground/50">At least 8 characters.</p>
        </div>

        {state?.error && <p className="text-sm text-emphasis">{state.error}</p>}
        {state?.success && <p className="text-sm text-positive">{state.success}</p>}

        <button
          type="submit"
          disabled={pending}
          className="gradient-accent mt-2 rounded-full px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-[0_4px_16px_rgba(168,118,62,0.35)] transition-transform hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
        >
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-foreground/60">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent underline">
          Log in
        </Link>
      </p>
    </main>
  );
}
