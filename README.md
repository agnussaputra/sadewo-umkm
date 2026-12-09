# SADEWO — AI untuk UMKM: Solusi Pemasaran & Analisis Penjualan

Proyek Startup & Tugas Kelompok **Technopreneurship (Kelompok 6)** — Program Studi Sistem Informasi, FILKOM, Universitas Pamulang (`05SIFK003`).
Anggota: Ikhsan, Agnus, Adji, Daniel, Ribut Wahyudi, Siswanto.

## Stack Teknologi
- **Framework**: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- **Database**: Supabase PostgreSQL (`pg`)
- **AI Engine**: Groq (`openai/gpt-oss-120b`) + fallback pintar
- **Auth & Security**: JWT HTTP-only cookie (`jose`), `bcryptjs`, `Zod`, OTP 6-digit (Brevo), Social OAuth 2.0 (Google, GitHub, Facebook)
- **State**: Zustand
- **Deploy**: Vercel (`sin1` — Singapura)

## Cara Menjalankan di Lokal
1. Buat project baru di **Supabase** (region Singapore).
2. Buka **SQL Editor** di Supabase, jalankan seluruh isi `supabase/sadewo_schema.sql`.
3. Salin `.env.example` menjadi `.env.local` lalu isi `DATABASE_URL`, `JWT_SECRET`, `GROQ_API_KEY`, dan `BREVO_API_KEY`.
4. Jalankan perintah berikut di terminal:
   ```bash
   npm install
   npm run dev
   ```
5. Buka `http://localhost:3000`. Untuk demo cepat saat presentasi, klik tombol **Masuk Demo Instan (Kedai Kopi Sadewo)** di halaman Login.

## Cara Deploy ke Vercel
1. Push folder ini ke repository GitHub.
2. Import project di Vercel, masukkan semua variabel dari `.env.local` ke **Environment Variables** Vercel (ubah `NEXT_PUBLIC_APP_URL` menjadi URL Vercel kamu).
3. Klik **Deploy** (otomatis memakai region `sin1` Singapura dari `vercel.json`).
