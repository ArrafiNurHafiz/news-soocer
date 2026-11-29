import Link from "next/link";
import { ArticleCard } from "@/components/ArticleCard";
import { MatchScoreCard } from "@/components/MatchScoreCard";
import { StandingsTable } from "@/components/StandingsTable";
import { getPublishedArticles } from "@/services/news-service";
import { getMatches, getStandings } from "@/services/match-service";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [articles, matches, standings] = await Promise.all([
    getPublishedArticles({ limit: 15 }),
    getMatches(),
    getStandings("premier-league"),
  ]);

  const headline = articles.find((a) => a.isHeadline) ?? articles[0];
  const remaining = articles.filter((a) => a.id !== headline?.id);
  const topBriefing = remaining.slice(0, 4);
  const gridArticles = remaining.slice(4);

  return (
    <div className="space-y-12">
      {/* 1. Monocle Frontpage Asymmetric Hero Split */}
      <section aria-labelledby="headline-title" className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <h1 id="headline-title" className="sr-only">
          Berita Sepakbola Terbaru Hari Ini
        </h1>

        <div className="lg:col-span-7 lg:border-r lg:pr-8" style={{ borderColor: "var(--border-secondary)" }}>
          {headline ? (
            <ArticleCard article={headline} variant="hero" />
          ) : (
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Belum ada berita utama tersedia.
            </p>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="mb-3 flex items-center justify-between border-b-2 border-black pb-2">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-black">
              Sorotan Utama
            </h2>
            <Link
              href="/cari"
              className="text-[11px] font-semibold uppercase tracking-[0.08em] hover:underline"
              style={{ color: "var(--text-secondary)" }}
            >
              Indeks →
            </Link>
          </div>
          <div className="divide-y" style={{ borderColor: "var(--border-secondary)" }}>
            {topBriefing.map((article, idx) => (
              <ArticleCard key={article.id} article={article} variant="compact" index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Warm Cream Monocle Editorial Band: Matchday Briefing */}
      <section
        aria-labelledby="match-widget"
        className="border-y py-7 px-5 sm:px-7 animate-editorial"
        style={{
          backgroundColor: "var(--surface-neutral-primary)",
          borderColor: "var(--border-secondary)",
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-2.5 w-2.5"
              style={{ backgroundColor: "var(--brand-yellow)" }}
            />
            <h2 id="match-widget" className="font-serif-editorial text-xl font-semibold text-black">
              Matchday Briefing — Jadwal &amp; Skor
            </h2>
          </div>
          <Link
            href="/pertandingan"
            className="text-[11px] font-semibold uppercase tracking-[0.1em] text-black editorial-link-underline"
          >
            Semua Laga →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {matches.slice(0, 4).map((m) => (
            <MatchScoreCard key={m.id} match={m} />
          ))}
        </div>
      </section>

      {/* 3. Lower Editorial Grid + Standings Sidebar */}
      <section aria-labelledby="latest-news" className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-5 flex items-center justify-between border-b-2 border-black pb-2">
            <h2 id="latest-news" className="font-serif-editorial text-2xl font-semibold text-black">
              Laporan &amp; Berita Terbaru
            </h2>
            <Link
              href="/cari"
              className="text-[11px] font-semibold uppercase tracking-[0.1em] text-black editorial-link-underline"
            >
              Arsip Berita →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
            {(gridArticles.length > 0 ? gridArticles : remaining).map((article) => (
              <ArticleCard key={article.id} article={article} variant="grid" />
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="flex items-center justify-between">
            <h2 id="standings-widget" className="text-[11px] font-bold uppercase tracking-[0.12em] text-black">
              Klasemen Premier League
            </h2>
            <Link
              href="/klasemen"
              className="text-[11px] font-semibold uppercase tracking-[0.08em] hover:underline"
              style={{ color: "var(--text-secondary)" }}
            >
              Lengkap →
            </Link>
          </div>
          <StandingsTable rows={standings} compact />
        </aside>
      </section>
    </div>
  );
}
