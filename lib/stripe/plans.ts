export const STRIPE_PRICE_IDS = {
  monthly: process.env.STRIPE_PRICE_ID_MONTHLY!,
  annual: process.env.STRIPE_PRICE_ID_ANNUAL!,
} as const;

export type PlanKey = keyof typeof STRIPE_PRICE_IDS;

export const PLAN_DISPLAY = {
  monthly: { label: "Monthly", price: "$12/mo" },
  annual: { label: "Annual", price: "$99/yr" },
} as const;
