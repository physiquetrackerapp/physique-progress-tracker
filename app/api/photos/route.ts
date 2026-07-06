import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { checkInId, storagePath, angle } = await request.json();

  // Defense in depth: the path must live inside this user's own folder,
  // even though the storage RLS policy already enforces this at the bucket level.
  if (typeof storagePath !== "string" || !storagePath.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: "Invalid storage path" }, { status: 400 });
  }

  const { data: checkIn } = await supabase
    .from("check_ins")
    .select("user_id")
    .eq("id", checkInId)
    .single();

  if (!checkIn || checkIn.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: photo, error } = await supabase
    .from("photos")
    .insert({ check_in_id: checkInId, storage_path: storagePath, angle: angle ?? null })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ id: photo.id }, { status: 201 });
}
