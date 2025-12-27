# 🔧 Supabase Veritabanı Kurulum Rehberi

## Sorun
"Failed to fetch" hatası alıyorsun çünkü Supabase veritabanı tabloları henüz oluşturulmamış.

## Çözüm 1: Supabase Veritabanını Kur (ÖNERİLEN)

### Adım 1: Supabase'e Git
1. [supabase.com](https://supabase.com) adresine git
2. Giriş yap (Google hesabınla)
3. Projeyi aç: **yicagcjmkzdpjyutlewt** (URL'den görebilirsin)

### Adım 2: SQL Editor'ü Aç
1. Sol menüden **SQL Editor** sekmesine tıkla
2. **New Query** butonuna tıkla

### Adım 3: Veritabanı Kodlarını Çalıştır
1. `components/DATABASE_KODLARI.md` dosyasını aç
2. **TÜM İÇERİĞİ** kopyala (satır 1'den 111'e kadar)
3. Supabase SQL Editor'e yapıştır
4. **RUN** butonuna bas (veya Ctrl+Enter)

### Adım 4: Başarı Kontrolü
SQL çalıştıktan sonra şu mesajı görmelisin:
```
Success. No rows returned
```

Bu normal! Tablolar oluşturuldu demektir.

### Adım 5: Tabloları Kontrol Et
1. Sol menüden **Table Editor** sekmesine git
2. Şu tabloları göreceksin:
   - ✅ profiles
   - ✅ folders
   - ✅ notes
   - ✅ chats
   - ✅ activity_logs

### Adım 6: Uygulamayı Test Et
1. Frontend'i yenile (F5)
2. Kayıt ol butonuna tıkla
3. Email ve şifre gir
4. Artık "Failed to fetch" hatası almamalısın!

---

## Çözüm 2: Misafir Girişi Kullan (GEÇİCİ)

Supabase kurmak istemiyorsan:
1. Login sayfasında **"Misafir Girişi (Demo)"** butonuna tıkla
2. Uygulama veritabanı olmadan çalışır (notlar localStorage'da saklanır)

---

## Neden Bu Hata Oluyor?

Supabase'de tablolar olmadığı için:
- `supabase.auth.signUp()` çalışıyor
- Ama `handle_new_user()` trigger'ı `profiles` tablosuna yazamıyor
- Bu yüzden "Failed to fetch" hatası veriyor

Veritabanını kurduktan sonra her şey düzgün çalışacak! 🚀   
