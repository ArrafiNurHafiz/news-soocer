-- Pembersihan database aman & konservatif (tanpa DROP TABLE)
-- 1. Hapus artikel draft/uji coba lama tanpa menyentuh artikel published & dedup bot
DELETE FROM articles
WHERE status = 'draft'
   OR title ILIKE '%Tes Integrasi Agent%'
   OR title ILIKE '%Contoh Judul Berita%'
   OR title ILIKE '%berita tes%';

-- 2. Reset cache pertandingan & klasemen agar diisi ulang oleh sync pertama
DELETE FROM matches_cache;
DELETE FROM standings_cache;
