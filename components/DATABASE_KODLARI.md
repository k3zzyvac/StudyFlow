
-- 🗄️ TURBOLEARN / STUDYFLOW VERİTABANI KODLARI (FİNAL SÜRÜM)
-- Reis, bu dosyanın TAMAMINI kopyalayıp Supabase SQL Editor'e yapıştırıp RUN diyebilirsin.
-- Başındaki tireler (--) yorum satırıdır, kodun çalışmasını engellemez.
-- Hata almazsın, direkt çalışır.

-- ⚠️ 1. TEMİZLİK (Eski tabloları ve triggerları siler)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP TABLE IF EXISTS activity_logs CASCADE; -- YENİ EKLENDİ
DROP TABLE IF EXISTS chats CASCADE;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS folders CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;

-- ⚠️ 2. PROFİLLER TABLOSU (Gamification: XP ve Level Sistemi)
create table profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null unique,
  email text,
  xp int default 0,      -- Kazanılan Toplam Puan
  level int default 1,   -- Kullanıcı Seviyesi
  created_at timestamptz default now()
);

-- ⚠️ 3. KLASÖRLER TABLOSU
create table folders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  name text not null,
  color text default 'bg-gray-600',
  icon text default 'fa-folder',
  created_at timestamptz default now()
);

-- ⚠️ 4. NOTLAR TABLOSU (Paylaşım ve Tür Özellikli)
create table notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  folder_id uuid references folders(id) on delete set null,
  title text,
  body_html text,
  type text default 'normal', -- 'normal', 'ai'
  is_public boolean default false, -- Paylaşım için herkese açık mı?
  meta jsonb, -- Ekstra veriler (Sınav sonuçları, Youtube ID vb.)
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ⚠️ 5. SOHBET GEÇMİŞİ
create table chats (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  messages jsonb, 
  created_at timestamptz default now()
);

-- ⚠️ 6. AKTİVİTE LOGLARI (GRAFİK İÇİN YENİ TABLO)
create table activity_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  action_type text, -- 'note_create', 'exam_finish', 'pomodoro'
  xp_amount int default 0,
  created_at timestamptz default now()
);

-- ⚠️ 7. GÜVENLİK AYARLARI (RLS - Row Level Security)
alter table profiles enable row level security;
alter table folders enable row level security;
alter table notes enable row level security;
alter table chats enable row level security;
alter table activity_logs enable row level security;

-- POLİTİKALAR (Kimin neye izni var?)

-- Profil: Herkes kendi profilini görür ve günceller
create policy "Profil Sahibi Görme" on profiles for select using (auth.uid() = user_id);
create policy "Profil Sahibi Güncelleme" on profiles for update using (auth.uid() = user_id);

-- Klasörler: Sadece sahibi görür ve yönetir
create policy "Klasör Sahibi Tam Yetki" on folders for all using (auth.uid() = user_id);

-- Notlar: 
-- 1. Sahibi her şeyi yapabilir (Silme, Düzenleme, Görme)
create policy "Not Sahibi Tam Yetki" on notes for all using (auth.uid() = user_id);
-- 2. Eğer not 'is_public' ise, HERKES (giriş yapmayanlar dahil) görebilir
create policy "Herkese Açık Notları Görme" on notes for select using (is_public = true);

-- Sohbet: Sadece sahibi
create policy "Sohbet Sahibi Tam Yetki" on chats for all using (auth.uid() = user_id);

-- Aktivite Logları: Sadece sahibi ekler ve görür
create policy "Log Sahibi Tam Yetki" on activity_logs for all using (auth.uid() = user_id);

-- ⚠️ 8. OTOMATİK PROFİL OLUŞTURMA (Yeni üye olunca tetiklenir)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (user_id, email, xp, level)
  values (new.id, new.email, 0, 1);
  return new;
end;
$$ language plpgsql security definer;

-- Trigger'ı Auth tablosuna bağla
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- BİTTİ! 🎉
