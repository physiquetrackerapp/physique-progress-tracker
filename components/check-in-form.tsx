"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader, uploadPhoto, type PendingPhoto } from "./photo-uploader";
import { MAX_PHOTOS_PER_CHECKIN } from "@/lib/validation/check-in";

const FIELD_LABELS: Record<string, string> = {
  weightKg: "Weight (kg)",
  waistCm: "Waist (cm)",
  chestCm: "Chest (cm)",
  shouldersCm: "Shoulders (cm)",
  leftArmCm: "Left arm (cm)",
  rightArmCm: "Right arm (cm)",
  hipsCm: "Hips (cm)",
  thighCm: "Thigh (cm)",
  bodyFatPct: "Body fat %",
};

const GROUPS: { title: string; fields: string[] }[] = [
  { title: "Upper body", fields: ["chestCm", "shouldersCm", "leftArmCm", "rightArmCm"] },
  { title: "Core", fields: ["waistCm", "hipsCm"] },
  { title: "Overall", fields: ["weightKg", "thighCm", "bodyFatPct"] },
];

export function CheckInForm() {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [checkInDate, setCheckInDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [photos, setPhotos] = useState<PendingPhoto[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const body: Record<string, unknown> = { checkInDate, note: note || undefined };
      for (const key of Object.keys(FIELD_LABELS)) {
        if (values[key]) body[key] = values[key];
      }

      const res = await fetch("/api/check-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const { error: message } = await res.json();
        throw new Error(message ?? "Could not save check-in");
      }
      const { id } = await res.json();

      for (const photo of photos) {
        await uploadPhoto(id, photo);
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-10">
      <section className="glass flex flex-col gap-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-xs uppercase tracking-wide text-foreground/50">Photos</h2>
          <input
            type="date"
            value={checkInDate}
            onChange={(e) => setCheckInDate(e.target.value)}
            required
            aria-label="Check-in date"
            className="rounded-md border border-border bg-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-accent"
          />
        </div>
        <PhotoUploader photos={photos} onChange={setPhotos} maxPhotos={MAX_PHOTOS_PER_CHECKIN} />
      </section>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        {GROUPS.map((group) => (
          <section key={group.title} className="flex flex-col gap-4">
            <h2 className="font-mono text-xs uppercase tracking-wide text-foreground/50">
              {group.title}
            </h2>
            {group.fields.map((key) => (
              <div key={key} className="flex flex-col gap-1.5">
                <label htmlFor={key} className="text-sm text-foreground/70">
                  {FIELD_LABELS[key]}
                </label>
                <input
                  id={key}
                  type="number"
                  step="0.1"
                  inputMode="decimal"
                  value={values[key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                  className="rounded-md border border-border bg-surface px-3 py-2 font-mono text-sm outline-none focus:border-accent"
                />
              </div>
            ))}
          </section>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm text-foreground/70">
          Note (optional)
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>

      {error && <p className="text-sm text-emphasis">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="gradient-accent w-fit rounded-full px-7 py-3 text-sm font-medium text-accent-foreground shadow-[0_4px_16px_rgba(168,118,62,0.35)] transition-transform hover:scale-[1.03] disabled:opacity-50 disabled:hover:scale-100"
      >
        {submitting ? "Saving…" : "Save check-in"}
      </button>
    </form>
  );
}
