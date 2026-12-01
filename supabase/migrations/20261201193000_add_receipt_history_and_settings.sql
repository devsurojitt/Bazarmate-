create table public.receipt_history (
  user_id uuid not null references public.profiles(id) on delete cascade,
  id text not null check (char_length(id) between 1 and 128 and id !~ '[<>]'),
  title text not null check (char_length(title) between 1 and 200),
  currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
  currency_symbol text not null check (char_length(currency_symbol) between 1 and 8),
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  total_weight_grams numeric(14,3) not null default 0 check (total_weight_grams >= 0 and total_weight_grams < 1000000000),
  subtotal numeric(14,2) not null default 0 check (subtotal >= 0 and subtotal < 1000000000),
  discount_amount numeric(14,2) not null default 0 check (discount_amount >= 0 and discount_amount < 1000000000),
  grand_total numeric(14,2) not null default 0 check (grand_total >= 0 and grand_total < 1000000000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create table public.receipt_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
  updated_at timestamptz not null default timezone('utc', now())
);

create index receipt_history_user_created_idx
  on public.receipt_history (user_id, created_at desc);

create trigger receipt_history_set_updated_at
  before update on public.receipt_history
  for each row execute function public.set_updated_at();

create trigger receipt_settings_set_updated_at
  before update on public.receipt_settings
  for each row execute function public.set_updated_at();

alter table public.receipt_history enable row level security;
alter table public.receipt_settings enable row level security;

create policy receipt_history_owner_or_admin on public.receipt_history
  for all to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));

create policy receipt_settings_owner_or_admin on public.receipt_settings
  for all to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));
