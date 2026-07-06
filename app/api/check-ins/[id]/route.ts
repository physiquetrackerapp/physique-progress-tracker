import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { computeRatios } from "@/lib/ratios";
import { getUserPlan, canFreeUserAccessCheckIn } from "@/lib/entitlements";

const SIGNED_URL_TTL_SECONDS = 300;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: checkIn, error } = await supabase
    .from("check_ins")
    .select("id, check_in_date, note, user_id, measurements(*), photos(id, storage_path, angle)")
    .eq("id", id)
    .single();

  if (error || !checkIn || checkIn.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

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
      return NextResponse.json({ error: "Upgrade required to view this check-in" }, { status: 403 });
    }
  }

  const measurements = Array.isArray(checkIn.measurements)
    ? checkIn.measurements[0]
    : checkIn.measurements;

  const photos = await Promise.all(
    (checkIn.photos ?? []).map(async (p) => {
      const { data: signed } = await supabase.storage
        .from("progress-photos")
        .createSignedUrl(p.storage_path, SIGNED_URL_TTL_SECONDS);
      return { id: p.id, angle: p.angle, url: signed?.signedUrl ?? null };
    })
  );

  return NextResponse.json({
    id: checkIn.id,
    checkInDate: checkIn.check_in_date,
    note: checkIn.note,
    measurements: measurements ?? null,
    ratios: measurements
      ? computeRatios({
          waistCm: measurements.waist_cm,
          chestCm: measurements.chest_cm,
          shouldersCm: measurements.shoulders_cm,
          leftArmCm: measurements.left_arm_cm,
          rightArmCm: measurements.right_arm_cm,
        })
      : null,
    photos,
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: checkIn } = await supabase
    .from("check_ins")
    .select("user_id, photos(storage_path)")
    .eq("id", id)
    .single();

  if (!checkIn || checkIn.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const paths = (checkIn.photos ?? []).map((p) => p.storage_path);
  if (paths.length > 0) {
    await supabase.storage.from("progress-photos").remove(paths);
  }

  const { error } = await supabase.from("check_ins").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
