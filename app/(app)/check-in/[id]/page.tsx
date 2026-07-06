import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { computeRatios } from "@/lib/ratios";
import { getAccountStatus, hasFullAccess } from "@/lib/entitlements";

const SIGNED_URL_TTL_SECONDS = 300;

export default async function CheckInDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: checkIn } = await supabase
    .from("check_ins")
    .select("id, check_in_date, note, user_id, measurements(*), photos(id, storage_path, angle)")
    .eq("id", id)
    .single();

  if (!checkIn || checkIn.user_id !== user.id) notFound();

  const status = await getAccountStatus(supabase, user.id, user.created_at);
  if (!hasFullAccess(status)) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <h1 className="font-display text-xl font-semibold">Trial ended</h1>
        <p className="mt-2 text-sm text-foreground/60">
          Subscribe to keep viewing your check-ins and progress.
        </p>
      </div>
    );
  }

  const measurements = Array.isArray(checkIn.measurements)
    ? checkIn.measurements[0]
    : checkIn.measurements;
  const ratios = measurements
    ? computeRatios({
        waistCm: measurements.waist_cm,
        chestCm: measurements.chest_cm,
        shouldersCm: measurements.shoulders_cm,
        leftArmCm: measurements.left_arm_cm,
        rightArmCm: measurements.right_arm_cm,
      })
    : null;

  const photos = await Promise.all(
    (checkIn.photos ?? []).map(async (p) => {
      const { data: signed } = await supabase.storage
        .from("progress-photos")
        .createSignedUrl(p.storage_path, SIGNED_URL_TTL_SECONDS);
      return { id: p.id, angle: p.angle, url: signed?.signedUrl ?? null };
    })
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">
        {checkIn.check_in_date}
      </h1>
      {checkIn.note && <p className="text-sm text-foreground/65">{checkIn.note}</p>}

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map(
            (p) =>
              p.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.id}
                  src={p.url}
                  alt={p.angle ?? "Progress photo"}
                  className="aspect-square w-full rounded-md object-cover"
                />
              )
          )}
        </div>
      )}

      {measurements && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            ["Weight", measurements.weight_kg, "kg"],
            ["Waist", measurements.waist_cm, "cm"],
            ["Chest", measurements.chest_cm, "cm"],
            ["Shoulders", measurements.shoulders_cm, "cm"],
            ["Left arm", measurements.left_arm_cm, "cm"],
            ["Right arm", measurements.right_arm_cm, "cm"],
          ].map(([label, value, unit]) =>
            value != null ? (
              <div key={label as string} className="rounded-md border border-border bg-surface p-3">
                <p className="text-xs text-foreground/50">{label}</p>
                <p className="font-mono text-lg tabular-nums">
                  {value} {unit}
                </p>
              </div>
            ) : null
          )}
        </section>
      )}

      {ratios && (
        <section className="flex gap-6 font-mono text-sm tabular-nums">
          {ratios.shoulderToWaist != null && <p>Shoulder:Waist — {ratios.shoulderToWaist}</p>}
          {ratios.armToWaist != null && <p>Arm:Waist — {ratios.armToWaist}</p>}
          {ratios.chestToWaist != null && <p>Chest:Waist — {ratios.chestToWaist}</p>}
        </section>
      )}
    </div>
  );
}
