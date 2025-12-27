# 🔐 Google ile Giriş Kurulumu

## ✅ Kod Tarafı Tamamlandı!

Google ile giriş butonu eklendi ve çalışıyor. Şimdi sadece Supabase'de aktif etmen gerekiyor.

---

## 📋 Supabase'de Google OAuth Kurulumu

### Adım 1: Google Cloud Console'da OAuth Client Oluştur

#### 1.1 Google Cloud Console'a Git
1. [console.cloud.google.com](https://console.cloud.google.com)
2. Giriş yap
3. Yeni bir proje oluştur veya mevcut projeyi seç

#### 1.2 OAuth Consent Screen Ayarla
1. Sol menü → **APIs & Services** → **OAuth consent screen**
2. **External** seç → **Create**
3. Gerekli bilgileri doldur:
   - **App name:** StudyFlow
   - **User support email:** Email'in
   - **Developer contact:** Email'in
4. **Save and Continue**
5. **Scopes** kısmında hiçbir şey ekleme → **Save and Continue**
6. **Test users** ekle (kendi email'ini) → **Save and Continue**

#### 1.3 OAuth Client ID Oluştur
1. Sol menü → **APIs & Services** → **Credentials**
2. **+ CREATE CREDENTIALS** → **OAuth client ID**
3. **Application type:** Web application
4. **Name:** StudyFlow Web Client
5. **Authorized JavaScript origins:**
   ```
   http://localhost:5173
   ```
6. **Authorized redirect URIs:**
   ```
   https://[SUPABASE_PROJECT_ID].supabase.co/auth/v1/callback
   ```
   ⚠️ `[SUPABASE_PROJECT_ID]` yerine kendi Supabase project ID'ni yaz!
   Örnek: `https://ycgcwerutpkohvbypzwf.supabase.co/auth/v1/callback`

7. **Create** → **Client ID** ve **Client Secret** kopyala

---

### Adım 2: Supabase'de Google Provider'ı Aktif Et

1. [supabase.com/dashboard](https://supabase.com/dashboard) → Projeyi aç
2. Sol menü → **Authentication** → **Providers**
3. **Google** provider'ını bul ve tıkla
4. **Enable** toggle'ını aç
5. Google Cloud'dan aldığın bilgileri yapıştır:
   - **Client ID:** `xxxxx.apps.googleusercontent.com`
   - **Client Secret:** `GOCSPX-xxxxx`
6. **Save**

---

### Adım 3: Test Et! 🚀

1. Uygulamayı aç: http://localhost:5173
2. **"Google ile Giriş Yap"** butonuna tıkla
3. Google hesabını seç
4. İzin ver
5. Otomatik olarak dashboard'a yönlendirileceksin! ✅

---

## 🎯 Hızlı Test (Supabase Ayarları Olmadan)

Eğer şimdilik Google OAuth kurmak istemiyorsan:
- ✅ **Email/Şifre ile kayıt ol** çalışıyor
- ✅ **Misafir Girişi** çalışıyor

Google OAuth'u production'a çıkarken kurabilirsin!

---

## 🔧 Sorun Giderme

### "redirect_uri_mismatch" Hatası
- Google Cloud Console'da **Authorized redirect URIs** doğru mu kontrol et
- Supabase project URL'ini doğru yazdığından emin ol

### "Access blocked" Hatası
- OAuth Consent Screen'de **Test users** ekle
- Veya **Publishing status** → **In Production** yap

---

## 📌 Özet

1. ✅ Kod hazır (Auth.tsx'e Google butonu eklendi)
2. ⏳ Google Cloud Console'da OAuth Client oluştur
3. ⏳ Supabase'de Google provider'ı aktif et
4. 🚀 Test et!

**Şimdilik email/şifre veya misafir girişi ile devam edebilirsin!**
