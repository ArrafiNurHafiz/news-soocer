# Arsitektur Sistem — Portal Berita Sepakbola (Full Vercel + Integrasi AI Agent FB)

**Versi:** 1.0 | **Tanggal:** 2026-11-29 | **Acuan PRD:** `PRD.md@v1.0`  
**Visualisasi Interaktif:** `docs/arsitektur/arsitektur.html` (dihasilkan via Archify)

---

## 1. Gambaran Umum
Aplikasi dibangun sebagai proyek tunggal **Next.js (App Router, TypeScript)** yang di-deploy penuh di **Vercel**, terhubung ke **PostgreSQL Serverless (Neon/Supabase)** dan **Vercel Cron Jobs**, serta terintegrasi dengan **AI Agent FB (`hermes-wb`)**:

1. **Portal Publik & CMS (`src/app`, `src/components`)** — Halaman berita SSR/ISR, filter liga/klub, jadwal & klasemen, pencarian, komentar pembaca, serta panel CMS `/admin`.
2. **API, Cron & Integrasi (`src/app/api`)** — Route handler untuk komentar, pencarian, admin CMS, Cron agregator, serta endpoint khusus AI Agent FB (`/api/v1/agent/candidates` dan `/feed.xml`).
3. **Domain & Aggregator Services (`src/services`)** — Logika pengambilan RSS Liga Indonesia & Eropa, deduplikasi URL, opsional ringkasan AI, dan sinkronisasi skor/klasemen dari Football API.
4. **Auth & RBAC (`src/lib/auth`)** — Autentikasi pembaca/admin via Auth.js + validasi `CRON_SECRET` dan `AGENT_API_KEY`.
5. **Database (`src/db`)** — Schema PostgreSQL dan repositori query.

---

## 2. Keputusan Arsitektur (ADR)

### ADR-001: Full Vercel Stack (Next.js App Router + PostgreSQL Serverless)
- **Konteks:** User menginginkan hosting full di Vercel.
- **Keputusan:** Memakai Next.js App Router (SSR/ISR + API Routes + Vercel Cron) dengan PostgreSQL Serverless (Neon/Supabase) ber-connection pooling.

### ADR-002: Kontrak Integrasi Kompatibel dengan `hermes-wb` (`news-autoposter`)
- **Konteks:** Berdasarkan inspeksi `~/news-autoposter/fetch_news.py` di `hermes-wb`, bot FB memproses kandidat berformat `{ id, source, url, title, body, fetched_at }`.
- **Keputusan:** Website menyediakan `GET /api/v1/agent/candidates` (dengan `Authorization: Bearer <AGENT_API_KEY>`) yang mengembalikan struktur kompatibel + `image_url` & `league`, serta `GET /feed.xml` (RSS 2.0). Dengan begitu, AI Agent FB di `hermes-wb` cukup menarik berita dari website ini untuk diposting ke Facebook.

### ADR-003: Caching Skor & Klasemen di PostgreSQL
- **Konteks:** Football Data API memiliki batas request harian.
- **Keputusan:** Cron `/api/cron/sync-matches` menyimpan jadwal & klasemen ke tabel `matches_cache` dan `standings_cache`, sehingga halaman publik tidak pernah memanggil API eksternal secara langsung.
