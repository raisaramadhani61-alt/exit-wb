-- EXIT KYC: tabel, role admin, RLS, storage privat
do $$ begin create type public.app_role as enum ('admin','user'); exception when duplicate_object then null; end $$;
do $$ begin create type public.kyc_status as enum ('pending','approved','rejected'); exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

drop policy if exists "baca role sendiri" on public.user_roles;
create policy "baca role sendiri" on public.user_roles for select to authenticated using (user_id = auth.uid());
-- Tidak ada policy insert/update/delete: user tidak bisa mengubah role.

create table if not exists public.kyc_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text, nama text, telepon text,
  nik text unique, tempat_lahir text, tanggal_lahir date, pekerjaan text,
  kyc_status public.kyc_status not null default 'pending',
  rejection_reason text, face_score numeric,
  ktp_path text, selfie_path text,
  reviewed_by uuid, reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.kyc_profiles enable row level security;

drop policy if exists "user baca data sendiri" on public.kyc_profiles;
drop policy if exists "user isi data sendiri" on public.kyc_profiles;
drop policy if exists "user ubah data sendiri" on public.kyc_profiles;
drop policy if exists "admin baca semua" on public.kyc_profiles;
drop policy if exists "admin ubah semua" on public.kyc_profiles;
create policy "user baca data sendiri" on public.kyc_profiles for select to authenticated using (user_id = auth.uid());
create policy "user isi data sendiri" on public.kyc_profiles for insert to authenticated with check (user_id = auth.uid() and kyc_status = 'pending');
create policy "user ubah data sendiri" on public.kyc_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "admin baca semua" on public.kyc_profiles for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin ubah semua" on public.kyc_profiles for update to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Penjaga: user biasa tidak bisa mengubah status, reviewer, atau data yang sudah disetujui.
create or replace function public.kyc_guard() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.has_role(auth.uid(), 'admin') then return new; end if;
  if old.kyc_status = 'approved' then raise exception 'Data sudah diverifikasi'; end if;
  new.reviewed_by := old.reviewed_by;
  new.reviewed_at := old.reviewed_at;
  if old.kyc_status = 'rejected' then new.kyc_status := 'pending'; new.rejection_reason := null;
  else new.kyc_status := old.kyc_status; new.rejection_reason := old.rejection_reason; end if;
  return new;
end $$;
drop trigger if exists kyc_guard_trg on public.kyc_profiles;
create trigger kyc_guard_trg before update on public.kyc_profiles for each row execute function public.kyc_guard();

create table if not exists public.kyc_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, admin_id uuid not null,
  action text not null, reason text, created_at timestamptz not null default now()
);
alter table public.kyc_reviews enable row level security;
drop policy if exists "admin baca review" on public.kyc_reviews;
drop policy if exists "admin tulis review" on public.kyc_reviews;
create policy "admin baca review" on public.kyc_reviews for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin tulis review" on public.kyc_reviews for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));

-- Bucket PRIVAT untuk foto KTP dan selfie
insert into storage.buckets (id, name, public) values ('kyc-documents', 'kyc-documents', false) on conflict (id) do nothing;
drop policy if exists "kyc upload sendiri" on storage.objects;
drop policy if exists "kyc ubah sendiri" on storage.objects;
drop policy if exists "kyc baca sendiri atau admin" on storage.objects;
create policy "kyc upload sendiri" on storage.objects for insert to authenticated
  with check (bucket_id = 'kyc-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kyc ubah sendiri" on storage.objects for update to authenticated
  using (bucket_id = 'kyc-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "kyc baca sendiri atau admin" on storage.objects for select to authenticated
  using (bucket_id = 'kyc-documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.has_role(auth.uid(), 'admin')));

-- JALANKAN SETELAH admin mendaftar (ganti email, jalankan terpisah):
-- insert into public.user_roles (user_id, role) select id, 'admin' from auth.users where email = 'EMAIL-ADMIN-ANDA' on conflict do nothing;
