-- Orbit starter database schema for Supabase
-- Run this in the Supabase SQL Editor only after creating a project.
-- This MVP intentionally does not include direct messages or public email fields.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24),
  display_name text not null check (char_length(display_name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 160),
  preferred_language text not null default 'en' check (preferred_language in ('en','fa')),
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint follows_no_self_follow check (follower_id <> following_id)
);

create table if not exists public.post_likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_no_self_block check (blocker_id <> blocked_id)
);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete set null,
  reported_user_id uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  constraint report_has_target check (post_id is not null or reported_user_id is not null)
);

create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_author_id_idx on public.posts (author_id, created_at desc);
create index if not exists follows_following_idx on public.follows (following_id);
create index if not exists likes_post_id_idx on public.post_likes (post_id);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.post_likes enable row level security;
alter table public.user_blocks enable row level security;
alter table public.content_reports enable row level security;

-- Public profile fields only. Never store or expose email addresses in this table.
create policy "Profiles are readable" on public.profiles
  for select using (true);
create policy "Users create their own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users update their own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Posts are readable" on public.posts
  for select using (true);
create policy "Users create their own posts" on public.posts
  for insert with check (auth.uid() = author_id);
create policy "Users update their own posts" on public.posts
  for update using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Users delete their own posts" on public.posts
  for delete using (auth.uid() = author_id);

create policy "Follows are readable" on public.follows
  for select using (true);
create policy "Users follow as themselves" on public.follows
  for insert with check (auth.uid() = follower_id);
create policy "Users unfollow as themselves" on public.follows
  for delete using (auth.uid() = follower_id);

create policy "Likes are readable" on public.post_likes
  for select using (true);
create policy "Users like as themselves" on public.post_likes
  for insert with check (auth.uid() = user_id);
create policy "Users remove their own likes" on public.post_likes
  for delete using (auth.uid() = user_id);

create policy "Users see their own blocks" on public.user_blocks
  for select using (auth.uid() = blocker_id);
create policy "Users create their own blocks" on public.user_blocks
  for insert with check (auth.uid() = blocker_id);
create policy "Users remove their own blocks" on public.user_blocks
  for delete using (auth.uid() = blocker_id);

-- Reports are private: users may submit reports, but cannot read the report queue.
create policy "Users submit reports as themselves" on public.content_reports
  for insert with check (auth.uid() = reporter_id);

-- No direct-message table in this first version. Add messaging only after
-- account safety, reporting, blocking, moderation and privacy controls are ready.
