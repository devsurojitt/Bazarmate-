create table public.admins (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  granted_by uuid references public.profiles(id) on delete set null,
  active boolean not null default true,
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index admins_active_idx on public.admins (active) where active = true;

create trigger admins_set_updated_at before update on public.admins for each row execute function public.set_updated_at();

alter table public.admins enable row level security;

create policy admins_select_own_or_admin on public.admins for select to authenticated
using (user_id = (select auth.uid()) or (select public.is_admin()));

create policy admins_insert_admin_only on public.admins for insert to authenticated
with check ((select public.is_admin()));

create policy admins_update_admin_only on public.admins for update to authenticated
using ((select public.is_admin())) with check ((select public.is_admin()));

create policy admins_delete_admin_only on public.admins for delete to authenticated
using ((select public.is_admin()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  ) or exists (
    select 1 from public.admins a
    where a.user_id = (select auth.uid()) and a.active = true
  );
$$;

revoke execute on function public.is_admin() from public, anon, authenticated;
