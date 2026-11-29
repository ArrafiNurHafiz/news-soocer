# agents.md — src/components
## Peran Folder
Komponen UI reusable yang mematuhi token & state di `/design_system.md`.
## Scope
- Boleh: Komponen presentasional & interaktif (`ArticleCard`, `MatchScoreCard`, `StandingsTable`, `CommentSection`, `Navbar`, `Footer`).
- Dilarang: Mengakses database langsung atau menyimpan secret/env server.
## Dokumen Rujukan
- `/design_system.md`
- `/PRD.md` (FR-001, FR-002, FR-004, FR-006)
## Interface
- Ekspor komponen terketik (TypeScript) dengan props eksplisit dan state loading/empty/error.
## Aturan Lokal
- Gunakan `lucide-react` untuk ikon dan `tabular-nums` untuk skor/klasemen.
- Wajib memenuhi kontras WCAG AA dan `aria-label` pada tombol ikon.
## Validasi Lokal
`npm run typecheck && npm run lint`
## Agent Tetangga
- `src/app/agents.md` | Pages | Konsumen komponen
## Catatan Sinkronisasi
2026-11-29 | `PRD.md@v1.0` | `design_system.md@v1.0`
