import { z } from "zod";

export const checkInSchema = z.object({
  checkInDate: z.string().min(1, "Date is required"),
  note: z.string().max(500).optional(),
  weightKg: z.coerce.number().positive().optional(),
  waistCm: z.coerce.number().positive().optional(),
  chestCm: z.coerce.number().positive().optional(),
  shouldersCm: z.coerce.number().positive().optional(),
  leftArmCm: z.coerce.number().positive().optional(),
  rightArmCm: z.coerce.number().positive().optional(),
  hipsCm: z.coerce.number().positive().optional(),
  thighCm: z.coerce.number().positive().optional(),
  bodyFatPct: z.coerce.number().min(0).max(100).optional(),
});

export type CheckInInput = z.infer<typeof checkInSchema>;

export const MAX_PHOTOS_PER_CHECKIN = 4;
export const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // 8MB
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
