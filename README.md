# Kur'an-ı Kerim Web Sitesi

Next.js App Router, TypeScript, Tailwind CSS ve Supabase kullanan basit ve mobil uyumlu Kur'an okuma ve dinleme uygulaması.

## Kurulum

1. Node.js 20 veya daha yeni sürümü kurun.
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. `.env.example` dosyasını `.env.local` olarak kopyalayın ve Supabase bilgilerini doldurun:
   ```text
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   QURAN_API_BASE_URL=https://api.alquran.cloud/v1
   ```

## Geliştirme sunucusu

```bash
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

## Ücretsiz Supabase kurulumu

1. [supabase.com](https://supabase.com) adresinden ücretsiz bir proje oluşturun.
2. Project Settings > API bölümündeki **Project URL** değerini `NEXT_PUBLIC_SUPABASE_URL` alanına ekleyin.
3. Aynı bölümdeki **Publishable key** değerini `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` alanına ekleyin.
4. Supabase SQL Editor'de `supabase/schema.sql` dosyasının tüm içeriğini çalıştırın.

Yeni kullanıcılar otomatik olarak `USER` rolü alır.

## İlk admin kullanıcısı

Önce Supabase Authentication ile bir kullanıcı oluşturup kayıt oldurun. SQL Editor'de kullanıcının UUID değerini bularak çalıştırın:

```sql
update public.profiles
set role = 'ADMIN'
where id = 'KULLANICI_UUID_BURAYA';
```

## Derleme kontrolü

```bash
npm run typecheck
npm run build
```

## Ücretsiz yayınlama

Projeyi GitHub'a yükleyip Vercel'in ücretsiz planında yayınlayabilirsiniz. Vercel proje ayarlarında `.env.local` dosyasındaki değişkenleri ekleyin.

## İçerik kaynakları

- Sure ve ayet verileri: Al Quran Cloud API (`quran-uthmani`, `tr.diyanet`, `ar.alafasy`)
- Arapça okuma: Mishary Rashid Alafasy
