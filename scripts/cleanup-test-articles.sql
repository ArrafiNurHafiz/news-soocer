-- Pembersihan artikel tes dari tabel articles (aman, tanpa menghapus artikel berita asli seperti "...-minutes-...")
DELETE FROM articles
WHERE title ILIKE '%berita tes%'
   OR title ILIKE '%Tes Integrasi Agent%'
   OR title ILIKE '%Contoh Judul Berita Sepakbola%'
   OR title ILIKE '%Contoh Judul Berita%'
   OR slug ~* '(^|-)tes(-|$)'
   OR slug ILIKE '%berita-tes%'
   OR slug ILIKE '%tes-integrasi-agent%'
   OR excerpt ILIKE '%Caption berita tes%'
   OR content ILIKE '%Caption berita tes%'
RETURNING id, slug, title;
