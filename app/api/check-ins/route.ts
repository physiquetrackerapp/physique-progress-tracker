import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkInSchema } from "@/lib/validation/check-in";
import { computeRatios } from "@/lib/ratios";
import { getAccountStatus, hasFullAccess } from "@/lib/entitlements";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = await getAccountStatus(supabase, user.id, user.created_at);
  if (!hasFullAccess(status)) {
    return NextResponse.json({ checkIns: [], accountStatus: status });
  }

  const { data: checkIns, error } = await supabase
    .from("check_ins")
    .select("id, check_in_date, note, measurements(*), photos(id, angle)")
    .eq("user_id", user.id)
    .order("check_in_date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const result = checkIns.map((c) => {
    const measurements = Array.isArray(c.measurements) ? c.measurements[0] : c.measurements;
    return {
      id: c.id,
      checkInDate: c.check_in_date,
      note: c.note,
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
      photoCount: c.photos?.length ?? 0,
    };
  });

  return NextResponse.json({ checkIns: result, accountStatus: status });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const status = await getAccountStatus(supabase, user.id, user.created_at);
  if (!hasFullAccess(status)) {
    return NextResponse.json({ error: "Your trial has ended — subscribe to keep logging check-ins" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = checkInSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const input = parsed.data;

  const { data: checkIn, error: checkInError } = await supabase
    .from("check_ins")
    .insert({ user_id: user.id, check_in_date: input.checkInDate, note: input.note })
    .select("id")
    .single();

  if (checkInError) {
    return NextResponse.json({ error: checkInError.message }, { status: 500 });
  }

  const { error: measurementError } = await supabase.from("measurements").insert({
    check_in_id: checkIn.id,
    weight_kg: input.weightKg,
    waist_cm: input.waistCm,
    chest_cm: input.chestCm,
    shoulders_cm: input.shouldersCm,
    left_arm_cm: input.leftArmCm,
    right_arm_cm: input.rightArmCm,
    hips_cm: input.hipsCm,
    thigh_cm: input.thighCm,
    body_fat_pct: input.bodyFatPct,
  });

  if (measurementError) {
    return NextResponse.json({ error: measurementError.message }, { status: 500 });
  }

  return NextResponse.json({ id: checkIn.id }, { status: 201 });
}
