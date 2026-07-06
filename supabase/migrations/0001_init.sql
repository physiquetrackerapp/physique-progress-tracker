-- Core tables: profiles, check_ins, measurements, photos

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  unit_preference text not null default 'imperial' check (unit_preference in ('metric', 'imperial')),
  timezone text not null default 'UTC',
  created_at timestamptz not null default now()
);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  check_in_date date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

create table public.measurements (
  id uuid primary key default gen_random_uuid(),
  check_in_id uuid not null unique references public.check_ins(id) on delete cascade,
  weight_kg numeric(5,2),
  waist_cm numeric(5,2),
  chest_cm numeric(5,2),
  shoulders_cm numeric(5,2),
  left_arm_cm numeric(5,2),
  right_arm_cm numeric(5,2),
  hips_cm numeric(5,2),
  thigh_cm numeric(5,2),
  body_fat_pct numeric(4,1),
  created_at timestamptz not null default now()
);

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  check_in_id uuid not null references public.check_ins(id) on delete cascade,
  storage_path text not null,
  angle text check (angle in ('front', 'back', 'side', 'other')),
  created_at timestamptz not null default now()
);

create index check_ins_user_id_date_idx on public.check_ins (user_id, check_in_date desc);
create index photos_check_in_id_idx on public.photos (check_in_id);

-- Auto-create a profile row when a new auth user signs up
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
