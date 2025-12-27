
// ⚠️ DİKKAT: GELİŞTİRME MODU
// .env dosyan varsa oradan okur, yoksa buradaki varsayılanları kullanır.

const getEnv = (key: string) => {
  try {
    return (import.meta as any).env?.[key];
  } catch (e) { return undefined; }
};

export const config = {
  // Backend Adresi
  API_BASE_URL: getEnv('VITE_API_BASE_URL') || "http://localhost:8080",

  // ==========================================
  // 🔑 SUPABASE ŞİFRELERİ (.env dosyasından)
  // ==========================================
  // ARTIK HARDCODED DEĞİL! .env dosyasından okuyor.
  // Lütfen .env dosyasına VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ekleyin.
  SUPABASE_URL: getEnv('VITE_SUPABASE_URL') || "",

  SUPABASE_KEY: getEnv('VITE_SUPABASE_ANON_KEY') || ""
};
