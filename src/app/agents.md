# agents.md — src/app
## Peran Folder
Halaman publik Next.js App Router (SSR/ISR) dan panel CMS `/admin`.
## Scope
- Boleh: Page/Layout React Server & Client Components, metadata SEO/OpenGraph, pemanggilan service/repository.
- Dilarang: Query SQL mentah langsung di komponen tanpa `src/db`, hardcode warna di luar token `design_system.md`.
## Dokumen Rujukan
- `/PRD.md` (FR-001, FR-002, FR-003, FR-004, FR-007)
- `/design_system.md`
- `/docs/arsitektur/arsitektur.json`
## Interface
- Publik: `/`, `/berita/[slug]`, `/liga/[slug]`, `/pertandingan`, `/klasemen`, `/cari`
- Admin: `/admin` (dilindungi RBAC `ADMIN`/`EDITOR`)
## Aturan Lokal
- Gunakan token CSS dari `src/app/globals.css` sesuai `design_system.md`.
- Setiap halaman publik wajib memiliki `h1` tunggal dan metadata SEO.
## Validasi Lokal
`npm run typecheck && npm run lint && npm run build`
## Agent Tetangga
- `src/components/agents.md` | UI components | Import komponen terstandar
- `src/services/agents.md` | Domain services | Ambil data berita & pertandingan
## Catatan Sinkronisasi
2026-11-29 | `PRD.md@v1.0` | `arsitektur.json@1.0.0`
