# Status Proyek — Portal Berita Sepakbola (Full Vercel + Integrasi AI Agent FB)

**Terakhir diperbarui:** 2026-11-29  
**Mode Kerja:** Mode A (Implementasi v1.0 Selesai)  
**Status:** PASS (Siap Deploy ke Vercel & Setup `DATABASE_URL`)

---

## Ringkasan Progres
- [x] Dokumen `PRD.md` (`Disetujui`), `design_system.md`, dan `docs/arsitektur/*` selesai.
- [x] `agents.md` dibuat untuk seluruh 6 modul (`src/app`, `src/components`, `src/app/api`, `src/services`, `src/lib/auth`, `src/db`).
- [x] Proyek Next.js 15 (App Router, TypeScript, Tailwind CSS v4, Drizzle ORM, Auth.js v5) diinisialisasi & diimplementasikan.
- [x] Verifikasi `typecheck`, `lint`, `vitest` (7/7), dan `next build` (15/15 pages) seluruhnya lulus dengan exit code `0`.

---

## Langkah Deploy ke Vercel
1. Siapkan database PostgreSQL Serverless (Neon / Supabase / Vercel Postgres) dan salin `DATABASE_URL` ke Environment Variables Vercel.
2. Jalankan `npm run db:push` untuk membuat tabel di PostgreSQL.
3. Isi variabel wajib di Vercel: `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_EMAILS`, `CRON_SECRET`, `AGENT_API_KEY`, `NEXT_PUBLIC_SITE_URL`, serta opsional `FOOTBALL_DATA_API_KEY`.
4. Di server `hermes-wb`, arahkan `news-autoposter` untuk mengambil kandidat dari `GET https://<domain-vercel>/api/v1/agent/candidates` (header `Authorization: Bearer <AGENT_API_KEY>`) atau `https://<domain-vercel>/feed.xml`.
