# agents.md — src/services
## Peran Folder
Layanan domain: agregator RSS Liga Indonesia & Eropa, sinkronisasi jadwal/klasemen Football API, sanitasi konten, dan format kandidat untuk AI Agent FB.
## Scope
- Boleh: Fetch RSS/API eksternal dengan timeout, deduplikasi URL, sanitasi HTML, dan pemetaan data ke/dari `src/db`.
- Dilarang: Mengimpor komponen React/UI atau mengakses `NextRequest` langsung.
## Dokumen Rujukan
- `/PRD.md` (FR-004, FR-005, FR-008, NFR-002, NFR-003)
- `/docs/arsitektur/arsitektur.json`
## Interface
- `runRssAggregation()`, `syncLeaguesAndMatches()`, `getAgentCandidates()`, `buildRssXml()`
## Aturan Lokal
- Setiap fetch eksternal wajib memiliki `AbortSignal.timeout`.
- Kegagalan satu feed RSS tidak boleh menghentikan feed lainnya.
## Validasi Lokal
`npm run typecheck && npm test`
## Agent Tetangga
- `src/db/agents.md` | Database | Persistensi artikel & cache
- `src/app/api/agents.md` | API Routes | Pemanggil service
## Catatan Sinkronisasi
2026-11-29 | `PRD.md@v1.0` | `arsitektur.json@1.0.0`
