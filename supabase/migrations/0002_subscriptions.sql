-- Subscriptions read-cache. Stripe is the source of truth; this table is
-- written only by the Stripe webhook handler via the service-role client.

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  status text not null default 'free' check (
    status in ('free', 'trialing', 'active', 'past_due', 'canceled', 'incomplete')
  ),
  plan text not null default 'free' check (plan in ('free', 'monthly', 'annual')),
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_stripe_customer_id_idx on public.subscriptions (stripe_customer_id);
