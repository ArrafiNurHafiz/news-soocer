# agents.md — src/app/api
## Peran Folder
Route Handlers Next.js (Serverless) untuk API publik, Admin CMS, Vercel Cron, dan integrasi AI Agent FB (`hermes-wb`).
## Scope
- Boleh: Validasi input Zod, otorisasi RBAC/API Key/Cron Secret, pemanggilan `src/services`, respons JSON/XML terstruktur.
- Dilarang: Logic bisnis kompleks langsung di route handler, membocorkan stack trace di response produksi.
## Dokumen Rujukan
- `/PRD.md` (FR-003, FR-005, FR-006, FR-007, FR-008)
- `/docs/arsitektur/arsitektur.json`
## Interface
- `GET /api/v1/agent/candidates` (Bearer `AGENT_API_KEY`):
  - Response: `{ ok: true, count, candidates: [...], context?: { top_standings, upcoming_matches, recent_results } }`
  - `context` berisi 5 besar klasemen per liga, 5 jadwal mendatang terdekat, dan 5 hasil pertandingan terakhir untuk memperkaya caption bot FB.
- `POST /api/v1/agent/articles` (Bearer `AGENT_API_KEY`) — publish artikel dari AI Agent (`hermes-wb`):
  - Header: `Authorization: Bearer <AGENT_API_KEY>`, `Content-Type: application/json`
  - Body: `{ title (5..200), excerpt (10..500), content (>=20, HTML/teks), imageUrl? (URL), sourceUrl? (URL), status?: "published" }`
  - Idempotency: cek `sourceUrlHash` (dari `sourceUrl` atau `title` bila `sourceUrl` kosong); jika sudah ada → `200 { ok: true, slug, url, duplicate: true }`
  - Sukses baru → `201 { ok: true, slug, url, duplicate: false }`
  - Error: `401` (key invalid), `400` (body invalid), `503` (DB belum dikonfigurasi), `500` (DB error)
- `GET /feed.xml` (RSS 2.0 publik)
- `POST /api/cron/aggregate` & `POST /api/cron/sync-matches` (Bearer `CRON_SECRET`)
- `GET/POST /api/comments`, `GET/POST/PATCH/DELETE /api/admin/*`
## Aturan Lokal
- Semua input wajib divalidasi dengan `zod`.
- Endpoint admin wajib memanggil `requireAdmin()`; endpoint agent wajib `verifyAgentApiKey()`.
## Validasi Lokal
`npm run typecheck && npm test`
## Agent Tetangga
- `src/services/agents.md` | Services | Eksekusi logika bisnis
- `src/lib/auth/agents.md` | Auth | Guard RBAC & API Key
## Catatan Sinkronisasi
2026-11-29 | `PRD.md@v1.0` | `arsitektur.json@1.0.0`
