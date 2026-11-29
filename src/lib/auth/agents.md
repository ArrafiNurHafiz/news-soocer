# agents.md — src/lib/auth
## Peran Folder
Autentikasi Auth.js (NextAuth v5), RBAC (`ADMIN`/`EDITOR`/`USER`), serta verifikasi `AGENT_API_KEY` dan `CRON_SECRET`.
## Scope
- Boleh: Konfigurasi session, helper guard server-side, timing-safe secret comparison.
- Dilarang: Hardcode secret atau log token/credential.
## Dokumen Rujukan
- `/PRD.md` (Bagian 9, FR-006, FR-007, FR-008, NFR-003)
## Interface
- `auth()`, `requireAdmin()`, `verifyAgentApiKey()`, `verifyCronSecret()`
## Aturan Lokal
- Default deny: jika secret env tidak diset atau tidak cocok, tolak request dengan `401`/`403`.
## Validasi Lokal
`npm run typecheck && npm test`
## Agent Tetangga
- `src/app/api/agents.md` | API Routes | Menggunakan guard
- `src/db/agents.md` | Database | Lookup user & role
## Catatan Sinkronisasi
2026-11-29 | `PRD.md@v1.0` | `arsitektur.json@1.0.0`
