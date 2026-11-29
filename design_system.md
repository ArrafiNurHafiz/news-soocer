# Design System — Raps News (Monocle Editorial Reference)

**Versi:** 2.0 | **Tanggal:** 2026-11-29 | **Referensi Visual:** `https://monocle.com/`

---

## 1. Prinsip Desain
1. **Print-Inspired Editorial Authority:** Mengadopsi estetika majalah cetak & koran modern ala *Monocle*: sudut tajam (`0px–2px`), garis pemisah *hairline* (`1px`), ruang kosong lega, dan kontras tipografi Serif + Sans.
2. **Warm Cream & Stark Monochrome:** Dominasi putih bersih (`#FFFFFF`), krem hangat (`#FDFCF3`), dan hitam pekat (`#000000`) dengan aksen emas (`#FFC500`) serta merah siaran (`#E10912`).
3. **Refined Editorial Motion:** Transisi halus (`200ms–550ms` cubic-bezier) pada hover gambar (`scale(1.03)`), garis bawah tautan, dan reveal konten tanpa animasi berlebihan.

---

## 2. Design Tokens

| Token | Nilai | Penggunaan |
|-------|-------|------------|
| `--surface-primary` | `#FFFFFF` | Latar utama halaman & artikel |
| `--surface-secondary` | `#F9F9F9` | Latar utility bar & panel halus |
| `--surface-neutral-primary` | `#FDFCF3` | Pita editorial hangat (Matchday Briefing) |
| `--surface-inverted` | `#000000` | Footer & tombol CTA utama |
| `--text-primary` | `#000000` | Judul & teks utama |
| `--text-secondary` | `#6E6E6E` | Excerpt, metadata, label sekunder |
| `--brand-yellow` | `#FFC500` | Aksen highlight & badge editorial |
| `--accent-live` | `#E10912` | Badge `LIVE` pertandingan |
| `--accent-pitch` | `#019949` | Aksen status aktif |
| `--border-primary` | `#000000` | Garis pemisah section utama |
| `--border-secondary` | `#D9D9D9` | Garis pemisah antar-artikel |

---

## 3. Tipografi
- **Display / Headline (Serif):** `Newsreader` (menggantikan *Plantin*), Georgia, serif — bobot `500–700`, tracking `-0.02em`.
- **UI / Navigation / Kicker (Sans):** `Plus Jakarta Sans`, Helvetica Neue, sans-serif — uppercase tracked (`0.08em`) untuk label liga & metadata.
- **Scores / Standings (Mono):** `JetBrains Mono`, monospace (`tabular-nums`).
