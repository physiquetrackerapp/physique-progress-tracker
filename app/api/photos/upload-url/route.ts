import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createClient } from "@/lib/supabase/server";
import { MAX_PHOTOS_PER_CHECKIN, ALLOWED_PHOTO_TYPES } from "@/lib/validation/check-in";

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { checkInId, contentType } = await request.json();

  if (!ALLOWED_PHOTO_TYPES.includes(contentType)) {
    return NextResponse.json({ error: "Unsupported image type" }, { status: 400 });
  }

  const { data: checkIn } = await supabase
    .from("check_ins")
    .select("id, user_id, photos(id)")
    .eq("id", checkInId)
    .single();

  if (!checkIn || checkIn.user_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if ((checkIn.photos?.length ?? 0) >= MAX_PHOTOS_PER_CHECKIN) {
    return NextResponse.json({ error: "Photo limit reached for this check-in" }, { status: 400 });
  }

  const photoId = randomUUID();
  const path = `${user.id}/${checkInId}/${photoId}.${EXT_BY_TYPE[contentType]}`;

  const { data, error } = await supabase.storage
    .from("progress-photos")
    .createSignedUploadUrl(path);

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? "Could not create upload URL" }, { status: 500 });
  }

  return NextResponse.json({ path, token: data.token, photoId });
}
