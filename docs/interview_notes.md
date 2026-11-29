# Catatan Wawancara & Inspeksi — Website Berita Sepakbola (Full Vercel + Integrasi AI Agent FB)

**Tanggal:** 2026-11-29  
**Mode Kerja:** Mode A (Proyek Baru — Fase 1)  
**Status:** Selesai wawancara & inspeksi `hermes-wb`, siap ditinjau bersama `PRD.md`

---

## 1. Ringkasan Jawaban User

| # | Topik | Keputusan / Jawaban User |
|---|-------|--------------------------|
| 1 | **Cakupan Liga** | Keduanya: **Liga Indonesia** (Liga 1/Timnas) dan **Liga Eropa / Internasional** (EPL, La Liga, Serie A, UCL, dll.). |
| 2 | **Sumber Berita** | **Agregator otomatis** (RSS/News API) dengan kurasi/kelola di CMS. |
| 3 | **Fitur Wajib v1** | Lengkap: beranda, daftar & detail artikel, jadwal & hasil pertandingan + klasemen liga, filter per liga/klub, pencarian, komentar pembaca, dan panel CMS admin/editor. |
| 4 | **Hosting & Stack** | **Full Vercel** (Next.js App Router + TypeScript + Tailwind CSS + PostgreSQL Serverless + Vercel Cron). |
| 5 | **Integrasi Eksternal** | Terhubung dengan **AI Agent FB (`hermes-wb`)** agar berita sepakbola dari website dapat otomatis diambil/diposting ke Facebook beserta tautan balik ke website. |

---

## 2. Hasil Inspeksi `root@hermes-wb` (`~/news-autoposter`)
- Di server `hermes-wb` ditemukan modul `~/news-autoposter/fetch_news.py` yang bekerja dengan mengambil RSS feed, mengekstrak teks artikel (`<article>` / `<p>`), melakukan deduplikasi MD5 URL di `state.json`, dan menyimpan daftar kandidat ke `candidates.json` berformat:
  `{ "id", "source", "url", "title", "body", "fetched_at" }`.
- **Implikasi Arsitektur:** Website berita sepakbola ini akan menyediakan endpoint **RSS Feed publik (`/feed.xml`)** dan **JSON Agent Feed (`/api/v1/agent/candidates`)** yang kompatibel langsung dengan skema `news-autoposter` di `hermes-wb` (plus opsional *outgoing webhook*), sehingga AI Agent FB di `hermes-wb` dapat menarik berita sepakbola terbaru dari website kita untuk diposting ke Facebook.

---

## 3. Asumsi yang Ditetapkan untuk v1
1. **Penyajian Berita Agregator:** Artikel hasil agregasi RSS diringkas/disusun ulang secara aman (*AI-assisted summary/rewrite* atau *excerpt + canonical attribution*) dengan mencantumkan sumber asli, agar SEO optimal dan menghindari isu duplikat konten.
2. **Autentikasi Pembaca & CMS:** Menggunakan **Auth.js (NextAuth)** (Login Google / Email) untuk pembaca yang ingin berkomentar (mencegah spam), serta *Role-Based Access Control* (`ADMIN`, `EDITOR`, `USER`) untuk panel CMS.
3. **Bahasa & Gaya Visual:** Antarmuka berbahasa **Indonesia** dengan gaya **Sport Editorial Modern** (latar terang bersih untuk kenyamanan membaca artikel, dipadukan header/widget skor bernuansa *deep navy* dan aksen *emerald pitch*).
4. **Data Pertandingan & Klasemen:** Mengambil data dari API sepakbola pihak ketiga (mis. API-Football / Football-Data.org) yang di-cache di PostgreSQL/Vercel Data Cache agar hemat kuota request dan cepat diakses.
