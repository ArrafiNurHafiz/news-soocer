import type { StandingRow } from "./schema";

export interface SeedLeague {
  id: number;
  name: string;
  slug: string;
  country: string;
  externalApiId: string;
}

export interface SeedArticle {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  sourceName: string;
  sourceUrl: string;
  leagueSlug: string;
  leagueName: string;
  isHeadline: boolean;
  publishedAt: string;
}

export interface SeedMatch {
  id: number;
  leagueSlug: string;
  leagueName: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number | null;
  awayScore: number | null;
  status: "SCHEDULED" | "LIVE" | "FINISHED";
  kickoffAt: string;
}

export const SEED_LEAGUES: SeedLeague[] = [
  { id: 1, name: "Liga 1 Indonesia", slug: "liga-1-indonesia", country: "Indonesia", externalApiId: "id-liga1" },
  { id: 2, name: "Premier League", slug: "premier-league", country: "Inggris", externalApiId: "PL" },
  { id: 3, name: "La Liga", slug: "la-liga", country: "Spanyol", externalApiId: "PD" },
  { id: 4, name: "Serie A", slug: "serie-a", country: "Italia", externalApiId: "SA" },
  { id: 5, name: "Champions League", slug: "champions-league", country: "Eropa", externalApiId: "CL" },
];

export const SEED_ARTICLES: SeedArticle[] = [
  {
    id: 1,
    slug: "persib-bandung-kokoh-di-puncak-liga-1-usai-tundukkan-persebaya",
    title: "Persib Bandung Kokoh di Puncak Liga 1 Usai Tundukkan Persebaya 2-0",
    excerpt: "Kemenangan meyakinkan di Stadion Gelora Bandung Lautan Api membawa Maung Bandung memperlebar jarak di papan atas klasemen sementara.",
    content: "Persib Bandung tampil dominan sejak menit awal saat menjamu Persebaya Surabaya. Gol pembuka tercipta melalui skema serangan balik cepat pada babak pertama, sebelum gol kedua memastikan tiga poin penuh di hadapan puluhan ribu bobotoh.\n\nPelatih menekankan pentingnya menjaga konsistensi pertahanan menghadapi jadwal padat pekan depan. Dengan hasil ini, Persib mengoleksi keunggulan krusial dalam perburuan gelar musim ini.",
    imageUrl: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=1200&q=80",
    sourceName: "Redaksi Garuda Bola",
    sourceUrl: "https://example.com/berita/persib-persebaya",
    leagueSlug: "liga-1-indonesia",
    leagueName: "Liga 1 Indonesia",
    isHeadline: true,
    publishedAt: "2026-11-29T07:30:00.000Z",
  },
  {
    id: 2,
    slug: "arsenal-dan-liverpool-berbagi-angka-dalam-duel-sengit-premier-league",
    title: "Arsenal dan Liverpool Berbagi Angka dalam Duel Sengit Premier League",
    excerpt: "Laga penuh intensitas di London Utara berakhir imbang 2-2 setelah kedua tim saling berbalas gol hingga menit akhir.",
    content: "Pertarungan dua kandidat juara Premier League berlangsung dengan tempo tinggi sejak peluit awal. Arsenal sempat unggul lebih dulu lewat tendangan jarak jauh, namun Liverpool mampu merespons melalui transisi cepat.\n\nHasil imbang ini membuat persaingan papan atas Liga Inggris semakin ketat memasuki periode sibuk akhir tahun.",
    imageUrl: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=1200&q=80",
    sourceName: "Eropa Football Feed",
    sourceUrl: "https://example.com/berita/arsenal-liverpool",
    leagueSlug: "premier-league",
    leagueName: "Premier League",
    isHeadline: false,
    publishedAt: "2026-11-29T06:15:00.000Z",
  },
  {
    id: 3,
    slug: "real-madrid-amankan-kemenangan-penting-jelang-pekan-champions-league",
    title: "Real Madrid Amankan Kemenangan Penting Jelang Pekan Champions League",
    excerpt: "Los Blancos menang tipis 2-1 di laga tandang La Liga sekaligus menjaga kebugaran pemain kunci jelang kompetisi Eropa.",
    content: "Real Madrid menunjukkan efektivitas lini depan saat mencuri poin penuh di laga tandang. Rotasi cerdas di babak kedua membantu menjaga stamina skuad inti menghadapi jadwal Liga Champions tengah pekan nanti.",
    imageUrl: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80",
    sourceName: "La Liga Digest",
    sourceUrl: "https://example.com/berita/real-madrid-ucl",
    leagueSlug: "la-liga",
    leagueName: "La Liga",
    isHeadline: false,
    publishedAt: "2026-11-29T05:00:00.000Z",
  },
  {
    id: 4,
    slug: "inter-milan-lanjutkan-tren-tak-terkalahkan-di-serie-a",
    title: "Inter Milan Lanjutkan Tren Tak Terkalahkan di Serie A",
    excerpt: "Lini tengah solid membawa Nerazzurri meraih kemenangan keempat beruntun dan menjaga clean sheet di kandang.",
    content: "Inter Milan kembali memperlihatkan kedewasaan taktik di Serie A. Penguasaan bola yang rapi dan pressing tinggi membuat lawan kesulitan menciptakan peluang bersih sepanjang 90 menit.",
    imageUrl: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1200&q=80",
    sourceName: "Calcio Update",
    sourceUrl: "https://example.com/berita/inter-serie-a",
    leagueSlug: "serie-a",
    leagueName: "Serie A",
    isHeadline: false,
    publishedAt: "2026-11-28T22:00:00.000Z",
  },
];

export const SEED_MATCHES: SeedMatch[] = [
  {
    id: 1,
    leagueSlug: "liga-1-indonesia",
    leagueName: "Liga 1 Indonesia",
    homeTeam: "Persib Bandung",
    awayTeam: "Persebaya",
    homeScore: 2,
    awayScore: 0,
    status: "FINISHED",
    kickoffAt: "2026-11-29T08:30:00.000Z",
  },
  {
    id: 2,
    leagueSlug: "premier-league",
    leagueName: "Premier League",
    homeTeam: "Arsenal",
    awayTeam: "Liverpool",
    homeScore: 2,
    awayScore: 2,
    status: "FINISHED",
    kickoffAt: "2026-11-29T11:30:00.000Z",
  },
  {
    id: 3,
    leagueSlug: "premier-league",
    leagueName: "Premier League",
    homeTeam: "Man City",
    awayTeam: "Chelsea",
    homeScore: 1,
    awayScore: 0,
    status: "LIVE",
    kickoffAt: "2026-11-29T13:30:00.000Z",
  },
  {
    id: 4,
    leagueSlug: "la-liga",
    leagueName: "La Liga",
    homeTeam: "Barcelona",
    awayTeam: "Atletico Madrid",
    homeScore: null,
    awayScore: null,
    status: "SCHEDULED",
    kickoffAt: "2026-11-30T02:00:00.000Z",
  },
];

export const SEED_STANDINGS: Record<string, StandingRow[]> = {
  "liga-1-indonesia": [
    { position: 1, team: "Persib Bandung", played: 12, won: 9, draw: 2, lost: 1, goalDiff: 16, points: 29 },
    { position: 2, team: "Borneo FC", played: 12, won: 8, draw: 2, lost: 2, goalDiff: 12, points: 26 },
    { position: 3, team: "Persebaya", played: 12, won: 7, draw: 3, lost: 2, goalDiff: 8, points: 24 },
    { position: 4, team: "Persija Jakarta", played: 12, won: 6, draw: 4, lost: 2, goalDiff: 7, points: 22 },
    { position: 5, team: "Bali United", played: 12, won: 6, draw: 3, lost: 3, goalDiff: 5, points: 21 },
  ],
  "premier-league": [
    { position: 1, team: "Liverpool", played: 13, won: 10, draw: 2, lost: 1, goalDiff: 19, points: 32 },
    { position: 2, team: "Arsenal", played: 13, won: 9, draw: 3, lost: 1, goalDiff: 17, points: 30 },
    { position: 3, team: "Man City", played: 13, won: 9, draw: 2, lost: 2, goalDiff: 15, points: 29 },
    { position: 4, team: "Chelsea", played: 13, won: 7, draw: 4, lost: 2, goalDiff: 10, points: 25 },
    { position: 5, team: "Aston Villa", played: 13, won: 7, draw: 3, lost: 3, goalDiff: 6, points: 24 },
  ],
};
