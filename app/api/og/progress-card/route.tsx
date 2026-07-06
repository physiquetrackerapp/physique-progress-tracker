import { ImageResponse } from "next/og";
import { createClient } from "@/lib/supabase/server";
import { getAccountStatus, hasFullAccess } from "@/lib/entitlements";

async function loadCheckIn(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  id: string
) {
  const { data } = await supabase
    .from("check_ins")
    .select("id, check_in_date, user_id, measurements(*), photos(storage_path)")
    .eq("id", id)
    .single();

  if (!data || data.user_id !== userId) return null;

  const photoPath = data.photos?.[0]?.storage_path;
  let photoUrl: string | null = null;
  if (photoPath) {
    const { data: signed } = await supabase.storage
      .from("progress-photos")
      .createSignedUrl(photoPath, 300);
    photoUrl = signed?.signedUrl ?? null;
  }

  const measurements = Array.isArray(data.measurements) ? data.measurements[0] : data.measurements;

  return { date: data.check_in_date, photoUrl, waistCm: measurements?.waist_cm ?? null };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idBefore = searchParams.get("before");
  const idAfter = searchParams.get("after");

  if (!idBefore || !idAfter) {
    return new Response("Missing before/after check-in ids", { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  const status = await getAccountStatus(supabase, user.id, user.created_at);
  if (!hasFullAccess(status)) {
    return new Response("Subscribe to export a progress card", { status: 403 });
  }

  const [before, after] = await Promise.all([
    loadCheckIn(supabase, user.id, idBefore),
    loadCheckIn(supabase, user.id, idAfter),
  ]);

  if (!before || !after) return new Response("Check-in not found", { status: 404 });

  const waistDelta =
    before.waistCm != null && after.waistCm != null
      ? Math.round((after.waistCm - before.waistCm) * 10) / 10
      : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#0a0a0a",
          padding: 48,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flex: 1, gap: 24 }}>
          {[before, after].map((entry, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                flex: 1,
                flexDirection: "column",
                borderRadius: 16,
                overflow: "hidden",
                backgroundColor: "#171717",
              }}
            >
              {entry.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={entry.photoUrl}
                  alt={entry.date}
                  width={508}
                  height={508}
                  style={{ objectFit: "cover", width: "100%", height: 508 }}
                />
              ) : (
                <div style={{ display: "flex", width: "100%", height: 508 }} />
              )}
              <div style={{ display: "flex", color: "#e5e5e5", fontSize: 28, padding: 16 }}>
                {i === 0 ? "Before" : "After"} · {entry.date}
              </div>
            </div>
          ))}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 24,
          }}
        >
          <div style={{ display: "flex", color: "#a3a3a3", fontSize: 28 }}>
            {waistDelta != null ? `Waist: ${waistDelta > 0 ? "+" : ""}${waistDelta} cm` : ""}
          </div>
          <div style={{ display: "flex", color: "#737373", fontSize: 24 }}>
            physiquetracker.app
          </div>
        </div>
      </div>
    ),
    { width: 1080, height: 720 }
  );
}
