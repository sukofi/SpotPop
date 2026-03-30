-- ========================================
-- SpotPop スキーマ
-- Supabase ダッシュボード > SQL Editor で実行
-- ========================================

-- profiles テーブル
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default 'あなた',
  avatar text not null default '😊',
  created_at timestamptz not null default now()
);

-- bubbles テーブル
create table if not exists public.bubbles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  comment text not null,
  lat double precision not null,
  lng double precision not null,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- reactions テーブル
create table if not exists public.reactions (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid references public.profiles(id) on delete cascade not null,
  to_bubble_id uuid references public.bubbles(id) on delete cascade not null,
  emoji text not null,
  created_at timestamptz not null default now()
);

-- ========================================
-- RLS (Row Level Security)
-- ========================================

alter table public.profiles enable row level security;
alter table public.bubbles enable row level security;
alter table public.reactions enable row level security;

-- profiles: 全員閲覧可、自分のみ更新可
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- bubbles: 有効なもの全員閲覧可、自分のみ投稿・削除可
create policy "bubbles_select" on public.bubbles for select using (expires_at > now());
create policy "bubbles_insert" on public.bubbles for insert with check (auth.uid() = user_id);
create policy "bubbles_delete" on public.bubbles for delete using (auth.uid() = user_id);

-- reactions: 全員閲覧可、自分のみ投稿可
create policy "reactions_select" on public.reactions for select using (true);
create policy "reactions_insert" on public.reactions for insert with check (auth.uid() = from_user_id);

-- ========================================
-- 新規ユーザー登録時に自動でプロフィール作成
-- ========================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ========================================
-- Realtime 有効化
-- ========================================

alter publication supabase_realtime add table public.bubbles;
alter publication supabase_realtime add table public.reactions;
