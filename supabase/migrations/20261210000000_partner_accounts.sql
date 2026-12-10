
-- EXIT: Partner Accounts
-- Satu akun EXIT dapat terhubung ke beberapa mitra.

do $$
begin
  create type public.partner_account_status as enum (
    'pending_verification',
    'verified',
    'rejected'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.partner_accounts (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null
    references auth.users(id) on delete cascade,

  partner_id text not null
    check (length(trim(partner_id)) > 0),

  status public.partner_account_status
    not null default 'pending_verification',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint partner_accounts_user_partner_unique
    unique (user_id, partner_id)
);

-- Aktifkan Row Level Security
alter table public.partner_accounts enable row level security;

-- Buyer hanya dapat melihat akun mitra miliknya.
drop policy if exists "buyer baca akun mitra sendiri"
  on public.partner_accounts;

create policy "buyer baca akun mitra sendiri"
  on public.partner_accounts
  for select
  to authenticated
  using (user_id = auth.uid());

-- Buyer hanya dapat mendaftarkan akun dengan status pending.
drop policy if exists "buyer daftar akun mitra sendiri"
  on public.partner_accounts;

create policy "buyer daftar akun mitra sendiri"
  on public.partner_accounts
  for insert
  to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending_verification'
  );

-- Hanya admin yang dapat memperbarui status akun mitra.
drop policy if exists "admin kelola akun mitra"
  on public.partner_accounts;

create policy "admin kelola akun mitra"
  on public.partner_accounts
  for update
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Otomatis memperbarui updated_at.
create or replace function public.set_partner_account_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists partner_account_updated_at_trg
  on public.partner_accounts;

create trigger partner_account_updated_at_trg
before update on public.partner_accounts
for each row
execute function public.set_partner_account_updated_at();

create index if not exists idx_partner_accounts_user_id
  on public.partner_accounts(user_id);

create index if not exists idx_partner_accounts_partner_id
  on public.partner_accounts(partner_id);
