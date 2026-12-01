create extension if not exists pgcrypto;

create type public.app_role as enum ('user', 'admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text check (display_name is null or char_length(display_name) <= 120),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 2048),
  role public.app_role not null default 'user',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  currency_code text not null default 'INR' check (currency_code ~ '^[A-Z]{3}$'),
  currency_symbol text not null default '₹' check (char_length(currency_symbol) between 1 and 8),
  currency_name text not null default 'Indian Rupee' check (char_length(currency_name) between 1 and 80),
  language text not null default 'en' check (language in ('en', 'bn', 'hi')),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.saved_calculations (
  user_id uuid not null references public.profiles(id) on delete cascade,
  id text not null check (char_length(id) between 1 and 128 and id !~ '[<>]'),
  name text not null check (char_length(name) between 1 and 200),
  price_per_kg numeric(14,2) not null check (price_per_kg >= 0 and price_per_kg < 100000000),
  weight_grams numeric(14,3) not null check (weight_grams >= 0 and weight_grams < 1000000000),
  total_price numeric(14,2) not null check (total_price >= 0 and total_price < 1000000000),
  calculated_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create table public.custom_categories (
  user_id uuid not null references public.profiles(id) on delete cascade,
  id text not null check (char_length(id) between 1 and 128 and id !~ '[<>]'),
  name text not null check (char_length(name) between 1 and 50),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create table public.custom_presets (
  user_id uuid not null references public.profiles(id) on delete cascade,
  id text not null check (char_length(id) between 1 and 128 and id !~ '[<>]'),
  name text not null check (char_length(name) between 1 and 120),
  price_per_kg numeric(14,2) not null check (price_per_kg >= 0 and price_per_kg < 100000000),
  category text not null check (char_length(category) between 1 and 80),
  icon text not null default '📦' check (char_length(icon) between 1 and 32 and icon !~ '[<>]'),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index saved_calculations_user_created_idx on public.saved_calculations (user_id, created_at desc);
create index custom_categories_user_created_idx on public.custom_categories (user_id, created_at desc);
create index custom_presets_user_category_idx on public.custom_presets (user_id, category);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger settings_set_updated_at before update on public.user_settings for each row execute function public.set_updated_at();
create trigger saved_calculations_set_updated_at before update on public.saved_calculations for each row execute function public.set_updated_at();
create trigger custom_categories_set_updated_at before update on public.custom_categories for each row execute function public.set_updated_at();
create trigger custom_presets_set_updated_at before update on public.custom_presets for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (new.id, new.email, left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 120), left(new.raw_user_meta_data ->> 'avatar_url', 2048))
  on conflict (id) do update set email = excluded.email, updated_at = timezone('utc', now());
  insert into public.user_settings (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.saved_calculations enable row level security;
alter table public.custom_categories enable row level security;
alter table public.custom_presets enable row level security;

create policy profiles_select_own_or_admin on public.profiles for select to authenticated using (id = (select auth.uid()) or (select public.is_admin()));
create policy profiles_insert_own_user on public.profiles for insert to authenticated with check (id = (select auth.uid()) and role = 'user');
create policy profiles_update_own_or_admin on public.profiles for update to authenticated using (id = (select auth.uid()) or (select public.is_admin())) with check ((id = (select auth.uid()) and role = 'user') or (select public.is_admin()));
create policy settings_owner_or_admin on public.user_settings for all to authenticated using (user_id = (select auth.uid()) or (select public.is_admin())) with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy calculations_owner_or_admin on public.saved_calculations for all to authenticated using (user_id = (select auth.uid()) or (select public.is_admin())) with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy categories_owner_or_admin on public.custom_categories for all to authenticated using (user_id = (select auth.uid()) or (select public.is_admin())) with check (user_id = (select auth.uid()) or (select public.is_admin()));
create policy presets_owner_or_admin on public.custom_presets for all to authenticated using (user_id = (select auth.uid()) or (select public.is_admin())) with check (user_id = (select auth.uid()) or (select public.is_admin()));
