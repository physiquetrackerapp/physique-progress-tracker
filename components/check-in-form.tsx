"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PhotoUploader, uploadPhoto, type PendingPhoto } from "./photo-uploader";
import { MAX_PHOTOS_PER_CHECKIN } from "@/lib/validation/check-in";

const MEASUREMENT_FIELDS: { key: string; label: string }[] = [
  { key: "weightKg", label: "Weight (kg)" },
  { key: "waistCm", label: "Waist (cm)" },
  { key: "chestCm", label: "Chest (cm)" },
  { key: "shouldersCm", label: "Shoulders (cm)" },
  { key: "leftArmCm", label: "Left arm (cm)" },
  { key: "rightArmCm", label: "Right arm (cm)" },
  { key: "hipsCm", label: "Hips (cm)" },
  { key: "thighCm", label: "Thigh (cm)" },
  { key: "bodyFatPct", label: "Body fat %" },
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
      for (const { key } of MEASUREMENT_FIELDS) {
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="checkInDate" className="text-sm font-medium">
          Date
        </label>
        <input
          id="checkInDate"
          type="date"
          value={checkInDate}
          onChange={(e) => setCheckInDate(e.target.value)}
          required
          className="w-fit rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {MEASUREMENT_FIELDS.map(({ key, label }) => (
          <div key={key} className="flex flex-col gap-1.5">
            <label htmlFor={key} className="text-sm font-medium">
              {label}
            </label>
            <input
              id={key}
              type="number"
              step="0.1"
              inputMode="decimal"
              value={values[key] ?? ""}
              onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
              className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
            />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium">
          Note (optional)
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700"
        />
      </div>

      <PhotoUploader photos={photos} onChange={setPhotos} maxPhotos={MAX_PHOTOS_PER_CHECKIN} />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-fit rounded-md bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        {submitting ? "Saving…" : "Save check-in"}
      </button>
    </form>
  );
}
