import { createClient } from '@supabase/supabase-js';
import { config } from './config';

const supabaseUrl = config.SUPABASE_URL;
const supabaseAnonKey = config.SUPABASE_KEY;

// Validasyon kontrolü (Boolean olarak kesinleştirildi)
const isValid = !!(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('http') &&
  !supabaseUrl.includes('placeholder') &&
  supabaseAnonKey !== 'placeholder'
);

// Auth.tsx dosyasında kullanmak için dışarı aktarıyoruz
export const isConfigValid = isValid;

if (!isConfigValid) {
  console.warn("⚠️ Supabase Config Missing or Invalid. App will run in degraded mode.");
}

// Client oluşturma
export const supabase = createClient(
  isConfigValid ? supabaseUrl : 'https://ycgcwerutpkohvbypzwf.supabase.co',
  isConfigValid ? supabaseAnonKey : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InljZ2N3ZXJ1dHBrb2h2YnlwendmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzODk3NzksImV4cCI6MjA4MDk2NTc3OX0.Nb_NiyW9PeEcAfyM6MGFeV_rhPJu1zATwE1pr8XD8jk'
);