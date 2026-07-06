import { createClient } from "@/lib/supabase/server";
import { computeRatios } from "@/lib/ratios";
import { getUserPlan, freeVisibleCheckInIds } from "@/lib/entitlements";
import { PlanBadge } from "@/components/plan-badge";
import { TimelineList } from "@/components/timeline-list";
import { TrendChart, type TrendPoint } from "@/components/trend-chart";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const plan = await getUserPlan(supabase, user.id);

  const { data: checkIns } = await supabase
    .from("check_ins")
    .select("id, check_in_date, measurements(*), photos(id)")
    .eq("user_id", user.id)
    .order("check_in_date", { ascending: false });

  const all = checkIns ?? [];
  const visibleIds =
    plan === "paid"
      ? null
      : freeVisibleCheckInIds(all.map((c) => ({ id: c.id, checkInDate: c.check_in_date })));

  const entries = all.map((c) => {
    const measurements = Array.isArray(c.measurements) ? c.measurements[0] : c.measurements;
    const locked = visibleIds !== null && !visibleIds.has(c.id);
    return {
      id: c.id,
      checkInDate: c.check_in_date,
      locked,
      photoCount: c.photos?.length ?? 0,
      ratios:
        locked || !measurements
          ? null
          : computeRatios({
              waistCm: measurements.waist_cm,
              chestCm: measurements.chest_cm,
              shouldersCm: measurements.shoulders_cm,
              leftArmCm: measurements.left_arm_cm,
              rightArmCm: measurements.right_arm_cm,
            }),
    };
  });

  const trendData: TrendPoint[] = entries
    .filter((e) => !e.locked)
    .slice()
    .reverse()
    .map((e) => {
      const source = all.find((c) => c.id === e.id);
      const measurements = source
        ? Array.isArray(source.measurements)
          ? source.measurements[0]
          : source.measurements
        : null;
      return {
        date: e.checkInDate,
        waistCm: measurements?.waist_cm ?? null,
        shoulderToWaist: e.ratios?.shoulderToWaist ?? null,
      };
    });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <PlanBadge plan={plan} />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Trend
        </h2>
        <TrendChart data={trendData} />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Timeline
        </h2>
        <TimelineList entries={entries} />
      </section>
    </div>
  );
}
