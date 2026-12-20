# Kedai Kopi Ruang Aroma

Toko kopi online: katalog produk, keranjang, pembayaran Midtrans, dan admin (kelola produk + lihat penjualan).
Stack: HTML/CSS/JS statis + Vercel Serverless Functions (`/api`) + Supabase (Postgres) + Midtrans Snap.

## Deploy (gratis)
1. **Supabase**: buat project, buka SQL Editor, jalankan isi `db/schema.sql`. Ambil `Project URL` dan `service_role key` (Settings > API).
2. **Midtrans**: daftar akun sandbox, ambil Server Key & Client Key (Settings > Access Keys).
3. **Git**: `git init && git add . && git commit -m "init" && git push` ke repo GitHub.
4. **Vercel**: Add New Project > import repo > isi Environment Variables sesuai `.env.example` > Deploy.
5. **Webhook Midtrans**: Settings > Configuration > Payment Notification URL = `https://DOMAIN-KAMU.vercel.app/api/notify`.
6. Buka `/admin.html`, login pakai `ADMIN_PASSWORD`.

Tes bayar sandbox: kartu `4811 1111 1111 1114`, exp bebas, CVV `123`, OTP `112233`.

## Lokal
`npm i -g vercel && cp .env.example .env && vercel dev`

## Catatan
- Key rahasia hanya di environment variable, jangan di-commit.
- Harga dihitung ulang di server saat checkout, bukan dari browser.
- Production: set `MIDTRANS_PRODUCTION=true` dan pakai key production.


## https://supabase.com/
id : kedai-kopi-ruang-aroma
Pass Database : Aloez0987sf

midtrans
