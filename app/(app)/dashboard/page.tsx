import { createClient } from "@/lib/supabase/server";
import { computeRatios } from "@/lib/ratios";
import { getAccountStatus, hasFullAccess } from "@/lib/entitlements";
import { PlanBadge } from "@/components/plan-badge";
import { TimelineList } from "@/components/timeline-list";
import { TrendChart, type TrendPoint } from "@/components/trend-chart";
import { Stat } from "@/components/ui/stat";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const status = await getAccountStatus(supabase, user.id, user.created_at);

  if (!hasFullAccess(status)) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Dashboard</h1>
          <PlanBadge status={status} />
        </div>
        <div className="rounded-lg border border-dashed border-border p-8 text-center">
          <p className="text-sm text-foreground/60">
            Your trial has ended. Subscribe to keep logging and viewing your progress.
          </p>
          <a
            href="/settings/billing"
            className="mt-3 inline-block text-sm font-medium text-accent underline"
          >
            Subscribe
          </a>
        </div>
      </div>
    );
  }

  const { data: checkIns } = await supabase
    .from("check_ins")
    .select("id, check_in_date, measurements(*), photos(id)")
    .eq("user_id", user.id)
    .order("check_in_date", { ascending: false });

  const all = checkIns ?? [];

  const entries = all.map((c) => {
    const measurements = Array.isArray(c.measurements) ? c.measurements[0] : c.measurements;
    return {
      id: c.id,
      checkInDate: c.check_in_date,
      photoCount: c.photos?.length ?? 0,
      ratios: measurements
        ? computeRatios({
            waistCm: measurements.waist_cm,
            chestCm: measurements.chest_cm,
            shouldersCm: measurements.shoulders_cm,
            leftArmCm: measurements.left_arm_cm,
            rightArmCm: measurements.right_arm_cm,
          })
        : null,
    };
  });

  const trendData: TrendPoint[] = entries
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

  const latest = all[0];
  const latestMeasurements = latest
    ? Array.isArray(latest.measurements)
      ? latest.measurements[0]
      : latest.measurements
    : null;
  const latestRatio = entries[0]?.ratios?.shoulderToWaist ?? null;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Dashboard</h1>
        <PlanBadge status={status} />
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[220px_1fr]">
        <div className="flex flex-row gap-8 border-b border-border pb-8 lg:flex-col lg:gap-10 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-10">
          <Stat
            label="Weight"
            value={latestMeasurements?.weight_kg != null ? String(latestMeasurements.weight_kg) : "—"}
            unit="kg"
          />
          <Stat
            label="Shoulder:Waist"
            value={latestRatio != null ? String(latestRatio) : "—"}
            tone="accent"
          />
          <Stat label="Check-ins" value={String(entries.length)} tone="positive" />
        </div>

        <div className="flex flex-col gap-10">
          <section>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wide text-foreground/50">
              Trend
            </h2>
            <TrendChart data={trendData} />
          </section>

          <section>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-wide text-foreground/50">
              Timeline
            </h2>
            <TimelineList entries={entries} />
          </section>
        </div>
      </div>
    </div>
  );
}
