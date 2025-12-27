# 🔧 Email Doğrulama Sorununu Çözme

## Sorun
Kayıt olduktan sonra "Email not confirmed" hatası alıyorsun.

## Çözüm: Supabase'de Email Doğrulamayı Kapat

### Adım 1: Supabase Dashboard'a Git
1. [supabase.com/dashboard](https://supabase.com/dashboard)
2. Projeyi aç

### Adım 2: Authentication Ayarlarına Git
1. Sol menüden **Authentication** (🔐) sekmesine tıkla
2. **Providers** alt sekmesine git
3. **Email** provider'ını bul

### Adım 3: Email Doğrulamayı Kapat
1. Email provider'ına tıkla
2. **"Confirm email"** ayarını bul
3. **KAPAT** (toggle off)
4. **Save** butonuna bas

### Adım 4: Test Et
1. Uygulamaya dön: http://localhost:5173
2. Yeni bir hesap oluştur
3. Aynı email/şifre ile giriş yap
4. Artık "Email not confirmed" hatası almamalısın! ✅

---

## Alternatif: Email Doğrulama Açık Kalsın

Eğer email doğrulama açık kalmasını istiyorsan:
1. Kayıt olduktan sonra email'ini kontrol et
2. Supabase'den gelen doğrulama linkine tıkla
3. Sonra giriş yap

Ama **local development** için kapalı tutmak daha pratik! 🚀
