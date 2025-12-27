import { supabase } from './lib/supabaseClient';

// Supabase bağlantı testi
async function testSupabase() {
    console.log('🔍 Supabase Bağlantı Testi Başlıyor...');

    try {
        // 1. Supabase client kontrolü
        console.log('✅ Supabase client oluşturuldu');

        // 2. Veritabanı bağlantı testi
        const { data, error } = await supabase.from('profiles').select('count');

        if (error) {
            console.error('❌ Veritabanı hatası:', error);
            console.log('Hata detayı:', error.message);
            console.log('Hata kodu:', error.code);
        } else {
            console.log('✅ Veritabanı bağlantısı başarılı!');
            console.log('Profil sayısı:', data);
        }

        // 3. Auth test
        const { data: authData, error: authError } = await supabase.auth.getSession();
        if (authError) {
            console.error('❌ Auth hatası:', authError);
        } else {
            console.log('✅ Auth servisi çalışıyor');
        }

    } catch (err) {
        console.error('❌ Beklenmeyen hata:', err);
    }
}

// Sayfa yüklendiğinde test et
testSupabase();
