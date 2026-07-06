-- Row Level Security: every user can only ever read/write their own rows.
-- subscriptions is readable by its owner but writable only by the service
-- role (used exclusively by the Stripe webhook handler and cron jobs).

alter table public.profiles enable row level security;
alter table public.check_ins enable row level security;
alter table public.measurements enable row level security;
alter table public.photos enable row level security;
alter table public.subscriptions enable row level security;

create policy "profiles: owner can select" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: owner can update" on public.profiles
  for update using (auth.uid() = id);

create policy "check_ins: owner full access" on public.check_ins
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "measurements: owner full access" on public.measurements
  for all using (
    auth.uid() = (select user_id from public.check_ins where id = check_in_id)
  ) with check (
    auth.uid() = (select user_id from public.check_ins where id = check_in_id)
  );

create policy "photos: owner full access" on public.photos
  for all using (
    auth.uid() = (select user_id from public.check_ins where id = check_in_id)
  ) with check (
    auth.uid() = (select user_id from public.check_ins where id = check_in_id)
  );

create policy "subscriptions: owner can select" on public.subscriptions
  for select using (auth.uid() = user_id);
-- No insert/update/delete policy for regular users: only the service-role
-- key (which bypasses RLS) may write here, from the Stripe webhook handler.

-- Storage: private progress-photos bucket, path convention
-- {user_id}/{check_in_id}/{photo_id}.jpg — users may only touch their own folder.
insert into storage.buckets (id, name, public)
values ('progress-photos', 'progress-photos', false)
on conflict (id) do nothing;

create policy "progress-photos: owner can read own folder" on storage.objects
  for select using (
    bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "progress-photos: owner can upload to own folder" on storage.objects
  for insert with check (
    bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "progress-photos: owner can delete own files" on storage.objects
  for delete using (
    bucket_id = 'progress-photos' and (storage.foldername(name))[1] = auth.uid()::text
  );
