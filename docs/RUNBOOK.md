# Runbook — Physique Progress Tracker

Plain-English guide to the accounts you need to create and the info to hand back over before this goes live.

## 1. Accounts to create (5-10 minutes each)

1. **GitHub** — github.com/signup. This hosts the code.
2. **Vercel** — vercel.com/signup, sign in with GitHub. This hosts the live site.
3. **Supabase** — supabase.com/dashboard, create a new project (pick any region close to your users). This is the database, login system, and photo storage.
4. **Stripe** — dashboard.stripe.com/register. This handles payments — you'll need to complete their business/bank verification before you can accept real money (test mode works immediately, no verification needed).

## 2. Info to send back once created

From **Supabase** (Project Settings → API):
- Project URL
- `anon` public key
- `service_role` secret key (keep this one private — don't post it anywhere public)

From **Stripe** (Developers → API keys, start in **test mode**):
- Secret key
- Create two Products/Prices: "Monthly" (~$12/mo) and "Annual" (~$99/yr), send the two Price IDs
- Webhook signing secret (generated after the site is deployed and a webhook endpoint is registered — I'll walk you through this step when we get there)

## 3. What happens next

Once I have the Supabase and Stripe test-mode values, I plug them in and run the whole thing locally to prove it works end to end — signup, check-ins, comparisons, and a full test payment — before anything goes live or touches real money.

Only after that do we flip Stripe to live mode and push the real domain live.

## 4. Your ongoing part

- Approve pricing/copy changes when asked
- Post the launch announcement under your own name (I'll draft it)
- Glance at the dashboard periodically and tell me what to build next or kill
