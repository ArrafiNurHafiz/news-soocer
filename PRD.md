# PRD — Website Berita Sepakbola (Full Vercel + Integrasi AI Agent FB)

Versi: 1.0 | Tanggal: 2026-11-29 | Status: Disetujui

---

## 1. Ringkasan & Tujuan
Membangun **Portal Berita Sepakbola** modern yang di-hosting penuh di **Vercel** (Next.js App Router, TypeScript, PostgreSQL Serverless) untuk meliput **Liga Indonesia** dan **Liga Eropa/Internasional**. Website ini memiliki mesin **agregator berita otomatis** (Vercel Cron), widget **jadwal, hasil pertandingan, dan klasemen liga**, fitur **komentar pembaca**, **panel CMS admin/editor**, serta **API & RSS integrasi** yang terhubung langsung dengan **AI Agent FB (`hermes-wb`)** untuk distribusi otomatis ke Facebook.

---

## 2. Masalah yang Diselesaikan
1. **Update berita sepakbola yang lambat jika manual:** Dibutuhkan agregator RSS otomatis yang rutin menarik berita terbaru Liga Indonesia & Eropa, membersihkan formatnya, dan menyajikannya cepat.
2. **Pembaca butuh konteks pertandingan:** Pembaca berita bola ingin langsung melihat jadwal laga, skor terkini, dan klasemen liga di tempat yang sama tanpa berpindah situs.
3. **Distribusi ke media sosial (FB) masih terpisah:** AI Agent di `hermes-wb` (`news-autoposter`) membutuhkan sumber feed terstruktur khusus berita sepakbola dari website sendiri agar setiap postingan FB membawa traffic kembali ke website.

---

## 3. Pengguna & Persona
1. **Pembaca (Public / Registered User):** Mengakses berita terbaru, memfilter liga/klub, melihat klasemen/jadwal, mencari artikel, dan berdiskusi lewat kolom komentar (setelah login).
2. **Admin / Editor Redaksi:** Mengelola sumber RSS agregator, mengedit/mempublikasikan artikel hasil agregasi (atau menulis artikel baru), memoderasi komentar, dan memantau log sinkronisasi dengan AI Agent FB.
3. **AI Agent FB (`hermes-wb`):** Konsumen mesin yang menarik artikel terbaru terpublikasi via `/api/v1/agent/candidates` atau `/feed.xml` untuk diposting ke Facebook.

---

## 4. Scope

### 4.1 In-Scope (Must-have — v1.0)
- **Portal Publik:** Beranda (Headline, Berita Terbaru, Terpopuler, Widget Skor/Jadwal), halaman detail artikel SEO-friendly (SSR/ISR + OpenGraph/JSON-LD), halaman kategori Liga & Klub, halaman Jadwal & Klasemen, dan Pencarian.
- **Agregator Berita Otomatis:** Vercel Cron Job berkala mengambil RSS feed Liga Indonesia & Eropa, deduplikasi URL, optional AI summary/rewrite, lalu simpan sebagai `draft` atau `published` sesuai konfigurasi sumber.
- **Data Pertandingan & Klasemen:** Sinkronisasi terjadwal dari Football API ke cache PostgreSQL untuk Liga 1 Indonesia, EPL, La Liga, Serie A, dan UCL.
- **Komentar Pembaca:** Komentar berulir (*flat/1-level reply*) dengan autentikasi login (Auth.js) dan moderasi admin.
- **Panel CMS Admin/Editor (`/admin`):** Manajemen artikel (CRUD), manajemen sumber RSS, manajemen liga/klub, moderasi komentar, dan pengaturan integrasi AI Agent.
- **Integrasi AI Agent FB (`hermes-wb`):** Endpoint `GET /api/v1/agent/candidates` (terautentikasi `x-api-key`, kompatibel dengan skema `candidates.json` milik `news-autoposter`) dan `GET /feed.xml` (RSS 2.0).

### 4.2 In-Scope (Nice-to-have — v1.x)
- Outgoing Webhook ke `hermes-wb` saat artikel berstatus `breaking` terbit.
- Bookmark artikel dan personalisasi klub favorit untuk user yang login.

### 4.3 Out-of-Scope (Dilarang di v1.0)
- **Live video streaming pertandingan** (risiko hak cipta/DMCA).
- **Forum komunitas kompleks / chat real-time WebSocket.**
- **Sistem paywall / langganan berbayar.**
- **Modifikasi langsung skrip di server `hermes-wb` dari aplikasi Vercel** (komunikasi hanya via HTTP API/RSS pull atau webhook).

---

## 5. Kebutuhan Fungsional

| ID | Fitur | Deskripsi | Prioritas | Acceptance Criteria |
|----|-------|-----------|-----------|---------------------|
| **FR-001** | Beranda & Portal Berita | Menampilkan hero headline, daftar berita terbaru (pagination), berita per liga, dan sidebar jadwal/klasemen ringkas. | Must | Halaman beranda ter-render via SSR/ISR dengan TTFB cepat dan responsif di mobile & desktop. |
| **FR-002** | Detail Artikel & SEO | Halaman `/berita/[slug]` menampilkan judul, gambar utama, isi artikel, sumber atribusi, tag liga/klub, artikel terkait, dan metadata OpenGraph/JSON-LD. | Must | URL slug unik; tag `og:title`, `og:image`, `og:description` terisi valid agar preview link di Facebook tampil rapi. |
| **FR-003** | Filter Liga/Klub & Pencarian | Halaman `/liga/[slug]`, `/klub/[slug]`, dan `/cari?q=...` memfilter berita berdasarkan liga, klub, atau kata kunci judul/isi. | Must | Pencarian mengembalikan hasil relevan dalam ≤ 500 ms (PostgreSQL full-text / ILIKE terindeks). |
| **FR-004** | Jadwal, Hasil & Klasemen | Halaman `/pertandingan` & `/klasemen` menampilkan jadwal, skor akhir, dan tabel klasemen liga utama dari data yang disinkronkan via Cron. | Must | Data klasemen menampilkan posisi, main, menang, seri, kalah, selisih gol, dan poin; tetap tampil dari cache DB meski API eksternal sedang limit. |
| **FR-005** | Agregator RSS Otomatis | Endpoint Cron `/api/cron/aggregate` mengambil RSS feed aktif, melakukan deduplikasi MD5/URL, optional AI summary, dan menyimpan artikel baru ke DB. | Must | Tidak ada artikel duplikat dari URL yang sama; kegagalan satu feed RSS tidak menghentikan feed lainnya. |
| **FR-006** | Komentar Pembaca | User terautentikasi dapat mengirim dan menghapus komentarnya sendiri pada halaman artikel; komentar melewati sanitasi XSS. | Must | User belum login diarahkan ke tombol login; payload HTML/script berbahaya di komentar ter-escape/ditolak. |
| **FR-007** | Panel CMS Admin/Editor | Halaman `/admin` (dilindungi RBAC `ADMIN`/`EDITOR`) untuk membuat/mengedit/publish/archive artikel, kelola sumber RSS, dan moderasi komentar. | Must | Non-admin yang mengakses `/admin` atau `/api/admin/*` mendapat `401/403`. |
| **FR-008** | API Integrasi AI Agent FB | Endpoint `GET /api/v1/agent/candidates` (memerlukan header `Authorization: Bearer <AGENT_API_KEY>`) mengembalikan daftar artikel terbaru berformat `{ id, source, url, title, body, image_url, league, fetched_at }` plus `GET /feed.xml`. | Must | Respons JSON sesuai kontrak `news-autoposter` di `hermes-wb`; request tanpa API key valid ditolak dengan `401`. |
| **FR-009** | Monetisasi Skrip Iklan | Memuat skrip iklan Popunder (`afders.org`) dan Social Bar (`bicea.org`) secara non-blocking (`afterInteractive`) di halaman publik, dan menonaktifkannya di `/admin`. | Must | Kedua skrip termuat di halaman publik dengan `data-cfasync="false"` tanpa memblokir render atau muncul di CMS `/admin`. |

---

## 6. Kebutuhan Non-Fungsional

| ID | Kategori | Kriteria |
|----|----------|----------|
| **NFR-001** | Arsitektur Serverless Vercel | Semua route, Cron Jobs, dan koneksi DB PostgreSQL kompatibel dengan Vercel Serverless/Edge (menggunakan connection pooling Prisma/Drizzle + Neon/Supabase). |
| **NFR-002** | Performa & Caching | Halaman publik memanfaatkan ISR/cache header (`revalidate`) sehingga beban DB rendah dan skor Lighthouse Performance ≥ 85. |
| **NFR-003** | Keamanan | Proteksi CSRF, sanitasi HTML artikel/komentar, validasi Zod pada semua API input, rate limit pada endpoint komentar/pencarian, dan secret hanya di Vercel Environment Variables. |
| **NFR-004** | Aksesibilitas & SEO | Memenuhi kontras WCAG AA, struktur heading semantik (`h1` tunggal per halaman), `sitemap.xml`, dan `robots.txt`. |
| **NFR-005** | Observabilitas | Log terstruktur untuk setiap eksekusi Cron agregator & sinkronisasi jadwal tersimpan di tabel `cron_logs` agar mudah diaudit dari CMS. |

---

## 7. Alur Pengguna & Integrasi
1. **Alur Agregator → Portal:** Vercel Cron memanggil `/api/cron/aggregate` → mengambil RSS → cek duplikat di PostgreSQL → (opsional) ringkas dengan LLM → simpan sebagai `published`/`draft`.
2. **Alur Portal → AI Agent FB (`hermes-wb`):** AI Agent FB di `hermes-wb` memanggil `GET /api/v1/agent/candidates?limit=10` secara berkala (atau membaca `/feed.xml`) → memilih berita menarik → membuat caption FB + menyertakan URL artikel website (`https://domain.vercel.app/berita/[slug]`) → posting ke Facebook.
3. **Alur Pembaca:** Klik link dari Facebook / Google → baca artikel di `/berita/[slug]` → cek klasemen/jadwal → login & berkomentar.

---

## 8. Model Data (Ringkas — PostgreSQL)
- **`users`**: `id`, `name`, `email`, `image`, `role` (`ADMIN|EDITOR|USER`), `created_at`.
- **`leagues`**: `id`, `name`, `slug`, `country`, `external_api_id`, `logo_url`.
- **`clubs`**: `id`, `league_id` (FK), `name`, `slug`, `logo_url`.
- **`rss_sources`**: `id`, `name`, `feed_url`, `default_league_id` (FK), `auto_publish` (bool), `is_active` (bool), `last_fetched_at`.
- **`articles`**: `id`, `slug` (unique), `title`, `excerpt`, `content`, `image_url`, `source_name`, `source_url` (unique hash), `league_id` (FK), `author_id` (FK nullable), `status` (`draft|published|archived`), `is_headline` (bool), `published_at`, `created_at`.
- **`comments`**: `id`, `article_id` (FK), `user_id` (FK), `body`, `status` (`visible|hidden`), `created_at`.
- **`matches_cache`**: `id`, `league_id` (FK), `external_match_id`, `home_team`, `away_team`, `home_score`, `away_score`, `status`, `kickoff_at`, `updated_at`.
- **`standings_cache`**: `id`, `league_id` (FK), `season`, `payload_json`, `updated_at`.
- **`cron_logs`**: `id`, `job_name`, `status`, `items_processed`, `error_message`, `executed_at`.

---

## 9. Autentikasi & Otorisasi
- **User & CMS:** Auth.js (NextAuth v5) dengan Google OAuth / Credentials, session JWT/DB, middleware proteksi `/admin` dan `/api/admin/*`.
- **Vercel Cron:** Dilindungi header `Authorization: Bearer <CRON_SECRET>`.
- **AI Agent FB (`hermes-wb`):** Dilindungi header `Authorization: Bearer <AGENT_API_KEY>`.

---

## 10. Integrasi & Dependensi
1. **Next.js (App Router, TypeScript)** + **Tailwind CSS** — Frontend & API Routes di Vercel.
2. **PostgreSQL Serverless (Neon / Supabase)** + **Drizzle ORM / Prisma** — Database & schema migrations.
3. **Auth.js (NextAuth)** — Autentikasi user & RBAC admin.
4. **Vercel Cron Jobs** — Penjadwalan agregator RSS & sinkronisasi skor/klasemen.
5. **Football Data API** (mis. Football-Data.org / API-Football) — Sumber resmi jadwal & klasemen.
6. **LLM API (opsional)** — Ringkasan/parafrase berita agregasi.
7. **AI Agent FB (`hermes-wb`)** — Konsumen API `/api/v1/agent/candidates` & `/feed.xml`.

---

## 11. Asumsi, Risiko & Known Issues
- **Batas Durasi Vercel Cron (Hobby vs Pro):** Di paket Vercel Hobby, Cron berjalan maksimal 1x/hari dengan timeout fungsi 10–60 detik. **Mitigasi:** Desain `/api/cron/aggregate` memproses batch kecil per eksekusi (maks 5–10 feed/run) dengan timeout HTTP ketat (5 detik/feed), atau dapat dipicu juga oleh `hermes-wb` via endpoint cron yang terautentikasi.
- **Scraping Konten RSS:** Beberapa portal berita hanya menyediakan ringkasan di RSS. **Mitigasi:** Simpan ringkasan + atribusi sumber asli (canonical link), jangan mem-bypass paywall/anti-bot.

---

## 12. Kriteria Sukses
1. Portal berita sepakbola ter-deploy di Vercel dengan seluruh halaman publik, klasemen, jadwal, pencarian, komentar, dan CMS berfungsi tanpa error.
2. Agregator otomatis berhasil mengisi artikel Liga Indonesia & Eropa tanpa duplikasi.
3. AI Agent FB di `hermes-wb` dapat mengambil kandidat berita dari `/api/v1/agent/candidates` (atau `/feed.xml`) dengan format yang kompatibel langsung.

---

## 13. Riwayat Perubahan
| Versi | Tanggal | Perubahan |
|-------|---------|-----------|
| 1.0 | 2026-11-29 | Draf awal PRD Website Berita Sepakbola (Full Vercel + Integrasi `hermes-wb`). |
| 1.1 | 2026-11-29 | Penambahan FR-009 untuk skrip iklan Popunder & Social Bar di halaman publik. |
