"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type PendingPhoto = { angle: string; file: File; previewUrl: string };

export function PhotoUploader({
  photos,
  onChange,
  maxPhotos,
}: {
  photos: PendingPhoto[];
  onChange: (photos: PendingPhoto[]) => void;
  maxPhotos: number;
}) {
  const [error, setError] = useState<string | null>(null);

  function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    setError(null);
    const incoming = Array.from(fileList);
    if (photos.length + incoming.length > maxPhotos) {
      setError(`You can add up to ${maxPhotos} photos per check-in.`);
      return;
    }
    const next = [
      ...photos,
      ...incoming.map((file) => ({ angle: "front", file, previewUrl: URL.createObjectURL(file) })),
    ];
    onChange(next);
  }

  function removeAt(index: number) {
    onChange(photos.filter((_, i) => i !== index));
  }

  function setAngle(index: number, angle: string) {
    onChange(photos.map((p, i) => (i === index ? { ...p, angle } : p)));
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium">Progress photos</label>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        className="text-sm"
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((p, i) => (
            <div key={p.previewUrl} className="flex flex-col gap-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.previewUrl}
                alt="Progress preview"
                className="aspect-square w-full rounded-md object-cover"
              />
              <select
                value={p.angle}
                onChange={(e) => setAngle(i, e.target.value)}
                className="rounded border border-neutral-300 px-1.5 py-1 text-xs dark:border-neutral-700"
              >
                <option value="front">Front</option>
                <option value="back">Back</option>
                <option value="side">Side</option>
                <option value="other">Other</option>
              </select>
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="text-xs text-red-600 underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** Uploads a single photo directly to Supabase Storage via a server-issued signed URL, then registers it. */
export async function uploadPhoto(checkInId: string, photo: PendingPhoto) {
  const supabase = createClient();

  const urlRes = await fetch("/api/photos/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ checkInId, contentType: photo.file.type }),
  });
  if (!urlRes.ok) throw new Error((await urlRes.json()).error ?? "Could not start upload");
  const { path, token } = await urlRes.json();

  const { error: uploadError } = await supabase.storage
    .from("progress-photos")
    .uploadToSignedUrl(path, token, photo.file);
  if (uploadError) throw uploadError;

  const registerRes = await fetch("/api/photos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ checkInId, storagePath: path, angle: photo.angle }),
  });
  if (!registerRes.ok) throw new Error((await registerRes.json()).error ?? "Could not save photo");
}
