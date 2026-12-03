create table if not exists public.short_links (
  code text primary key check (code ~ '^[A-Za-z0-9_-]{3,40}$'),
  destination text not null check (destination ~* '^https?://'),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.short_links enable row level security;

grant select, insert, delete on table public.short_links to authenticated;
grant select on table public.short_links to service_role;

create policy "users can read their own links"
  on public.short_links for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "users can create their own links"
  on public.short_links for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "users can delete their own links"
  on public.short_links for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists short_links_user_created_idx
  on public.short_links (user_id, created_at desc);
