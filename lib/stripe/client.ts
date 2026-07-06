import "server-only";
import Stripe from "stripe";

let _stripe: Stripe | null = null;

// Lazily instantiated so importing this module (e.g. during Next.js build-time
// page-data collection) never throws just because env vars aren't set yet.
export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }
  return _stripe;
}
