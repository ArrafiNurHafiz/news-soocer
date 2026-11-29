# news-soocer

Portal Berita Sepakbola (Liga Indonesia & Eropa/Internasional) berbasis **Next.js App Router (TypeScript)**, **PostgreSQL Serverless (Drizzle ORM)**, **Auth.js**, dan **Vercel Cron**, lengkap dengan API integrasi untuk **AI Agent FB (`hermes-wb`)**.

## Fitur Utama
- Berita sepakbola Liga Indonesia & Eropa (SSR/ISR + OpenGraph SEO + RSS `/feed.xml`).
- Jadwal, hasil pertandingan, dan klasemen liga (`/pertandingan`, `/klasemen`, `/liga/[slug]`).
- Pencarian artikel (`/cari`), komentar pembaca terautentikasi, dan panel CMS (`/admin`).
- Agregator RSS otomatis (`/api/cron/aggregate`) & sinkronisasi jadwal/klasemen (`/api/cron/sync-matches`).
- Endpoint integrasi `GET /api/v1/agent/candidates` (Bearer `AGENT_API_KEY`) kompatibel dengan `news-autoposter`.

## Setup Lokal & Deploy Vercel
1. Salin `.env.example` menjadi `.env.local` dan lengkapi variabel lingkungan.
2. Instal dependensi & jalankan migrasi schema:
   ```bash
   npm install
   npm run db:push
   npm run dev
   ```
3. Verifikasi kualitas:
   ```bash
   npm run typecheck && npm run lint && npm test && npm run build
   ```
