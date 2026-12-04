create table if not exists public.short_links (
  code text primary key check (code ~ '^[A-Za-z0-9_-]{3,40}$'),
  destination text not null check (destination ~* '^https?://'),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  meta_title text,
  meta_description text,
  meta_image text,
  fallback_meta_title text,
  fallback_meta_description text,
  fallback_meta_image text,
  meta_fetched_at timestamptz,
  notes text,
  tags text[] not null default '{}',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  custom_params jsonb not null default '{}'::jsonb,
  forward_params boolean not null default true,
  redirect_type smallint not null default 302,
  is_active boolean not null default true,
  expires_at timestamptz
);

alter table public.short_links add column if not exists updated_at timestamptz not null default now();
alter table public.short_links add column if not exists meta_title text;
alter table public.short_links add column if not exists meta_description text;
alter table public.short_links add column if not exists meta_image text;
alter table public.short_links add column if not exists fallback_meta_title text;
alter table public.short_links add column if not exists fallback_meta_description text;
alter table public.short_links add column if not exists fallback_meta_image text;
alter table public.short_links add column if not exists meta_fetched_at timestamptz;
alter table public.short_links add column if not exists notes text;
alter table public.short_links add column if not exists tags text[] not null default '{}';
alter table public.short_links add column if not exists utm_source text;
alter table public.short_links add column if not exists utm_medium text;
alter table public.short_links add column if not exists utm_campaign text;
alter table public.short_links add column if not exists utm_term text;
alter table public.short_links add column if not exists utm_content text;
alter table public.short_links add column if not exists custom_params jsonb not null default '{}'::jsonb;
alter table public.short_links add column if not exists forward_params boolean not null default true;
alter table public.short_links add column if not exists redirect_type smallint not null default 302;
alter table public.short_links add column if not exists is_active boolean not null default true;
alter table public.short_links add column if not exists expires_at timestamptz;

do $$
begin
  alter table public.short_links
    add constraint short_links_fallback_meta_image_http_check
    check (fallback_meta_image is null or fallback_meta_image = '' or fallback_meta_image ~* '^https?://');
exception when duplicate_object then
  null;
end $$;

do $$
begin
  alter table public.short_links
    add constraint short_links_meta_image_http_check
    check (meta_image is null or meta_image = '' or meta_image ~* '^https?://');
exception when duplicate_object then
  null;
end $$;

do $$
begin
  alter table public.short_links
    add constraint short_links_redirect_type_check
    check (redirect_type in (301, 302, 307, 308));
exception when duplicate_object then
  null;
end $$;

create or replace function public.set_short_links_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists short_links_set_updated_at on public.short_links;
create trigger short_links_set_updated_at
  before update on public.short_links
  for each row execute function public.set_short_links_updated_at();

alter table public.short_links enable row level security;

grant select, insert, update, delete on table public.short_links to authenticated;
grant select on table public.short_links to service_role;

drop policy if exists "users can read their own links" on public.short_links;
create policy "users can read their own links"
  on public.short_links for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "users can create their own links" on public.short_links;
create policy "users can create their own links"
  on public.short_links for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "users can update their own links" on public.short_links;
create policy "users can update their own links"
  on public.short_links for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "users can delete their own links" on public.short_links;
create policy "users can delete their own links"
  on public.short_links for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists short_links_user_created_idx
  on public.short_links (user_id, created_at desc);
