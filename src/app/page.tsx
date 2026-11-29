import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { MatchScoreCard } from "@/components/MatchScoreCard";
import { StandingsTable } from "@/components/StandingsTable";
import { getPublishedArticles } from "@/services/news-service";
import { getMatches, getStandings } from "@/services/match-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [articles, matches, standings] = await Promise.all([
    getPublishedArticles({ limit: 12 }),
    getMatches(),
    getStandings("premier-league"),
  ]);

  const headline = articles.find((a) => a.isHeadline) ?? articles[0];
  const restArticles = articles.filter((a) => a.id !== headline?.id);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-8">
        <section aria-labelledby="headline-title">
          <h1 id="headline-title" className="sr-only">
            Berita Sepakbola Terbaru Hari Ini
          </h1>
          {headline ? (
            <ArticleCard article={headline} variant="hero" />
          ) : (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Belum ada berita utama tersedia.
            </p>
          )}
        </section>

        <section aria-labelledby="latest-news">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="latest-news" className="font-display text-2xl font-bold">
              Berita Terbaru
            </h2>
            <Link
              href="/cari"
              className="text-sm font-semibold hover:underline"
              style={{ color: "var(--brand-primary)" }}
            >
              Semua Berita →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {restArticles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="grid" />
            ))}
          </div>
        </section>
      </div>

      <aside className="space-y-6 lg:col-span-4">
        <section aria-labelledby="match-widget">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="match-widget" className="font-display text-lg font-bold">
              Jadwal & Skor Terkini
            </h2>
            <Link
              href="/pertandingan"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--brand-primary)" }}
            >
              Lihat Semua
            </Link>
          </div>
          <div className="space-y-2.5">
            {matches.slice(0, 4).map((m) => (
              <MatchScoreCard key={m.id} match={m} />
            ))}
          </div>
        </section>

        <section aria-labelledby="standings-widget">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="standings-widget" className="font-display text-lg font-bold">
              Klasemen Premier League
            </h2>
            <Link
              href="/klasemen"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--brand-primary)" }}
            >
              Klasemen Lengkap
            </Link>
          </div>
          <StandingsTable rows={standings} compact />
        </section>
      </aside>
    </div>
  );
}
