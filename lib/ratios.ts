export type MeasurementInput = {
  waistCm: number | null;
  chestCm: number | null;
  shouldersCm: number | null;
  leftArmCm: number | null;
  rightArmCm: number | null;
};

function avgArm(m: MeasurementInput): number | null {
  const arms = [m.leftArmCm, m.rightArmCm].filter((v): v is number => v != null);
  if (arms.length === 0) return null;
  return arms.reduce((a, b) => a + b, 0) / arms.length;
}

function ratio(numerator: number | null, denominator: number | null): number | null {
  if (numerator == null || denominator == null || denominator === 0) return null;
  return Math.round((numerator / denominator) * 1000) / 1000;
}

/** Shoulder-to-waist ratio — the classic V-taper metric. */
export function shoulderToWaist(m: MeasurementInput): number | null {
  return ratio(m.shouldersCm, m.waistCm);
}

/** Arm-to-waist ratio. */
export function armToWaist(m: MeasurementInput): number | null {
  return ratio(avgArm(m), m.waistCm);
}

/** Chest-to-waist ratio. */
export function chestToWaist(m: MeasurementInput): number | null {
  return ratio(m.chestCm, m.waistCm);
}

export function computeRatios(m: MeasurementInput) {
  return {
    shoulderToWaist: shoulderToWaist(m),
    armToWaist: armToWaist(m),
    chestToWaist: chestToWaist(m),
  };
}
