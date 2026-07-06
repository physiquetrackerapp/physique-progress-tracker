import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { computeRatios } from "@/lib/ratios";
import { getUserPlan, canFreeUserAccessCheckIn } from "@/lib/entitlements";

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

  const plan = await getUserPlan(supabase, user.id);
  if (plan !== "paid") {
    const { data: allCheckIns } = await supabase
      .from("check_ins")
      .select("id, check_in_date")
      .eq("user_id", user.id)
      .order("check_in_date", { ascending: false });
    const allowed = canFreeUserAccessCheckIn(
      id,
      (allCheckIns ?? []).map((c) => ({ id: c.id, checkInDate: c.check_in_date }))
    );
    if (!allowed) {
      return (
        <div className="mx-auto max-w-lg text-center">
          <h1 className="text-xl font-semibold">Upgrade required</h1>
          <p className="mt-2 text-sm text-neutral-500">
            This check-in is outside your free-tier history. Upgrade to view your full timeline.
          </p>
        </div>
      );
    }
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
      <h1 className="text-2xl font-semibold tracking-tight">{checkIn.check_in_date}</h1>
      {checkIn.note && <p className="text-sm text-neutral-600 dark:text-neutral-400">{checkIn.note}</p>}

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
              <div key={label as string} className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
                <p className="text-xs text-neutral-500">{label}</p>
                <p className="text-lg font-semibold">
                  {value} {unit}
                </p>
              </div>
            ) : null
          )}
        </section>
      )}

      {ratios && (
        <section className="flex gap-6 text-sm">
          {ratios.shoulderToWaist != null && <p>Shoulder:Waist — {ratios.shoulderToWaist}</p>}
          {ratios.armToWaist != null && <p>Arm:Waist — {ratios.armToWaist}</p>}
          {ratios.chestToWaist != null && <p>Chest:Waist — {ratios.chestToWaist}</p>}
        </section>
      )}
    </div>
  );
}
