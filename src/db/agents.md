# agents.md — src/db
## Peran Folder
Schema PostgreSQL (Drizzle ORM), koneksi serverless pooled, dan query repository.
## Scope
- Boleh: Definisi tabel (`users`, `leagues`, `clubs`, `rss_sources`, `articles`, `comments`, `matches_cache`, `standings_cache`, `cron_logs`) dan query terketik.
- Dilarang: Mengubah schema tanpa memperbarui `PRD.md` & migration.
## Dokumen Rujukan
- `/PRD.md` (Bagian 8, NFR-001)
- `/docs/arsitektur/arsitektur.json`
## Interface
- Ekspor `db`, `schema`, serta helper repository per entitas.
## Aturan Lokal
- Gunakan connection pooling yang kompatibel dengan Vercel Serverless (`postgres` / `@neondatabase/serverless`).
- Wajib index pada kolom `slug`, `source_url_hash`, `league_id`, dan `published_at`.
## Validasi Lokal
`npm run typecheck && npm run db:generate`
## Agent Tetangga
- `src/services/agents.md` | Services | Konsumen repository
## Catatan Sinkronisasi
2026-11-29 | `PRD.md@v1.0` | `arsitektur.json@1.0.0`
