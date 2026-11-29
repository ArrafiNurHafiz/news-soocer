# Design System — Portal Berita Sepakbola

**Versi:** 1.0 | **Tanggal:** 2026-11-29 | **Acuan PRD:** `PRD.md@v1.0`

---

## 1. Prinsip Desain
1. **Editorial Clarity First:** Artikel berita harus nyaman dibaca (latar terang bersih, kontras tinggi, lebar kolom baca ideal 65–75 karakter).
2. **Matchday Energy:** Aksen visual terinspirasi atmosfer stadion (*Deep Pitch Navy* + *Emerald Turf* + *Goal Amber*) khusus untuk badge live/skor, header, dan CTA utama.
3. **Scannable Information:** Pembaca dapat langsung memindai headline, label liga, waktu terbit, dan skor klasemen dalam hitungan detik.
4. **Token-Driven (Zero Hardcode):** Semua komponen UI wajib memakai token CSS / konfigurasi Tailwind yang didefinisikan di dokumen ini.

---

## 2. Design Tokens

### 2.1 Warna (Semantic & Palette)
| Token | Nilai Hex | Penggunaan |
|-------|-----------|------------|
| `--bg-canvas` | `#F8FAFC` | Latar utama halaman publik |
| `--bg-surface` | `#FFFFFF` | Kartu artikel, modal, sidebar widget |
| `--bg-header` | `#0F172A` | Navbar utama, ticker skor, footer |
| `--bg-subtle` | `#F1F5F9` | Latar tabel ganjil, input search, chip non-aktif |
| `--text-primary` | `#0F172A` | Judul artikel, teks utama (kontras > 12:1 di `#FFFFFF`) |
| `--text-secondary` | `#475569` | Excerpt, metadata penulis, label tabel |
| `--text-muted` | `#64748B` | Timestamp, caption gambar |
| `--text-on-dark` | `#F8FAFC` | Teks di atas `--bg-header` / tombol primary |
| `--brand-primary` | `#059669` | Tombol utama, link aktif, aksen liga (Emerald 600) |
| `--brand-primary-hover` | `#047857` | Hover tombol utama |
| `--accent-live` | `#DC2626` | Badge `LIVE`, notifikasi breaking news |
| `--accent-warning` | `#D97706` | Status `Draft`, kartu kuning |
| `--border-default` | `#E2E8F0` | Garis pemisah kartu, tabel klasemen, input |

### 2.2 Tipografi
- **Font Display / Headline:** `Plus Jakarta Sans`, sans-serif (Bold `700` / ExtraBold `800`, tight tracking `-0.02em`).
- **Font Body / Artikel:** `Inter`, sans-serif (`16px` / `1rem`, `line-height: 1.7` untuk isi artikel).
- **Font Monospace / Skor & Menit:** `JetBrains Mono`, monospace (`tabular-nums` untuk tabel klasemen & skor agar angka sejajar rapi).

| Skala | Ukuran | Weight | Line Height | Penggunaan |
|-------|--------|--------|-------------|------------|
| `display-lg` | `2.25rem` (36px) | 800 | 1.15 | Judul Hero Headline & Detail Artikel |
| `heading-md` | `1.5rem` (24px) | 700 | 1.25 | Judul section ("Berita Terbaru", "Klasemen") |
| `card-title` | `1.125rem` (18px) | 700 | 1.35 | Judul kartu berita |
| `body` | `1rem` (16px) | 400 | 1.70 | Paragraf artikel |
| `caption` | `0.75rem` (12px) | 500 | 1.40 | Badge liga, waktu terbit, sumber |

### 2.3 Spacing, Radius, Shadow, Breakpoint & Z-Index
- **Spacing Scale:** Kelipatan `4px` (`4, 8, 12, 16, 24, 32, 48, 64`).
- **Border Radius:** `sm: 6px` (badge/chip), `md: 10px` (input/button), `lg: 14px` (kartu berita/widget), `full: 9999px` (avatar/pill).
- **Shadow:** `shadow-card: 0 1px 3px rgba(15, 23, 42, 0.06)`, `shadow-elevated: 0 10px 25px rgba(15, 23, 42, 0.10)`.
- **Breakpoints:** `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px` (max container width `1280px`).
- **Z-Index:** `base: 0`, `sticky-header: 40`, `dropdown: 50`, `modal: 60`, `toast: 70`.

---

## 3. Komponen Inti & State

| Komponen | Varian | State Wajib |
|----------|--------|-------------|
| **Button** | `primary` (Emerald), `secondary` (Outline), `ghost`, `danger` (Hapus/Moderasi) | `default`, `hover`, `active`, `disabled` (opacity 50%), `loading` (spinner) |
| **Input / Search** | `text`, `search`, `textarea` (komentar/CMS) | `default`, `focus` (ring Emerald), `error` (border merah + pesan error), `disabled` |
| **Article Card** | `hero` (16:9 besar), `grid` (kartu standar), `compact` (list sidebar) | `default`, `hover` (judul underline/emerald, gambar subtle zoom), `loading` (skeleton) |
| **Match Score Card** | `upcoming`, `live` (dot merah berkedip), `finished` | `default`, `empty` (tidak ada laga hari ini) |
| **Standings Table** | `mini-widget` (top 5), `full-table` (posisi, klub, M, M/S/K, SG, Poin) | `default`, `loading` (skeleton rows), `error` (pesan gagal muat) |
| **League/Club Badge** | `pill-liga`, `live-badge`, `status-cms` (`published`/`draft`/`archived`) | `default`, `active` (filter terpilih) |
| **Comment Item** | `published`, `admin-moderation` | `default`, `submitting`, `error` |
| **Navbar & Drawer** | `desktop-bar`, `mobile-drawer` | `default`, `scrolled`, `menu-open` |
| **Toast / Alert** | `success`, `error`, `info` | `visible`, `dismissed` |

---

## 4. Layout & Grid
- **Beranda Desktop (`≥ 1024px`):** Grid 12 kolom — 8 kolom utama (Hero Headline + Grid Berita Terbaru 2 kolom) + 4 kolom sidebar (Widget Jadwal/Skor + Mini Klasemen Liga).
- **Detail Artikel:** Konten artikel terpusat (`max-width: 720px`) di dalam grid 8+4 agar fokus membaca terjaga.
- **Mobile (`< 768px`):** Single column stack; ticker skor dapat di-scroll horizontal (`overflow-x-auto`).

---

## 5. Ikonografi & Aksesibilitas
- **Ikon:** Menggunakan `lucide-react` (konsisten stroke `1.75px`).
- **Aksesibilitas (WCAG AA):**
  - Kontras teks minimal `4.5:1` untuk teks normal dan `3:1` untuk teks besar.
  - Semua tombol ikon (mis. tombol menu mobile, hapus komentar) wajib memiliki `aria-label`.
  - Navigasi keyboard (`Tab`, `Enter`, `Esc` untuk modal/drawer) dan fokus ring terlihat jelas (`focus-visible:ring-2`).
  - Setiap gambar artikel wajib memiliki `alt` yang deskriptif.

---

## 6. Tone, Copywriting & Do/Don't
- **Bahasa UI:** Bahasa Indonesia baku yang dinamis dan ringkas (mis. *"Baca Selengkapnya"*, *"Hasil Pertandingan"*, *"Klasemen Sementara"*, *"Tulis Komentar..."*).
- **Do:** Gunakan `tabular-nums` untuk semua skor dan poin; tampilkan skeleton saat loading; beri atribusi sumber berita dengan jelas.
- **Don't:** Jangan menaruh iklan/pop-up yang menutupi teks; jangan pakai warna neon menyala yang merusak keterbacaan; jangan hardcode warna hex di komponen tanpa token.
