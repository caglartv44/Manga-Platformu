-- Manga Sitesi Projesi - Supabase Veritabani Semasi
-- Supabase SQL Editor'de calistirarak tablolari ve RLS politikalarini olusturun.

create extension if not exists "pgcrypto";

-- 1) Mangalar / Seriler tablosu
create table if not exists public.mangas (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  author text not null,
  status text not null default 'Taslak'
    check (status in ('Devam Ediyor', 'Tamamlandı', 'Ara Verdi', 'Taslak')),
  genres text[] not null default '{}',
  chapter_count integer not null default 0,
  cover_url text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Bolumler tablosu
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  manga_id uuid not null references public.mangas(id) on delete cascade,
  chapter_number numeric(8,2) not null,
  title text,
  page_urls text[] not null default '{}',
  read_count bigint not null default 0,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (manga_id, chapter_number)
);

-- 3) Yorumlar tablosu (moderasyon destekli)
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  manga_id uuid not null references public.mangas(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  content text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

-- 4) Kullanici profilleri tablosu
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'editor', 'admin')),
  created_at timestamptz not null default now()
);

-- updated_at otomatik guncelleme tetikleyicisi
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_mangas_updated_at on public.mangas;
create trigger set_mangas_updated_at
  before update on public.mangas
  for each row execute function public.handle_updated_at();

-- Row Level Security (RLS)
alter table public.mangas enable row level security;
alter table public.chapters enable row level security;
alter table public.comments enable row level security;
alter table public.profiles enable row level security;

-- Herkese acik okuma politikalari
create policy "Public read mangas" on public.mangas for select using (true);
create policy "Public read chapters" on public.chapters for select using (true);
create policy "Public read approved comments" on public.comments for select using (status = 'approved');

-- Sadece admin/editor yazma politikalari
create policy "Admin manage mangas" on public.mangas
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'editor')
    )
  );

create policy "Admin manage chapters" on public.chapters
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'editor')
    )
  );

create policy "Admin manage comments" on public.comments
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('admin', 'editor')
    )
  );
