begin;
create table public.blog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.blog_posts (
  id text primary key default gen_random_uuid()::text,
  title text not null check (length(trim(title)) > 0),
  content text not null default '',
  status text not null default 'draft' check (status in ('draft','published')),
  thumbnail text,
  author text not null default '관리자',
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  check (status <> 'published' or length(trim(content)) > 0)
);
create index blog_posts_date on public.blog_posts ("createdAt" desc);
alter table public.blog_admins enable row level security;
alter table public.blog_posts enable row level security;
revoke all on public.blog_admins, public.blog_posts from public, anon, authenticated;
grant select on public.blog_admins to authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
create policy own_membership on public.blog_admins for select to authenticated
  using (user_id = (select auth.uid()));
create policy published_posts on public.blog_posts for select to anon, authenticated
  using (status = 'published');
create policy manage_posts on public.blog_posts for all to authenticated
  using (exists (select 1 from public.blog_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.blog_admins where user_id = (select auth.uid())));
commit;
