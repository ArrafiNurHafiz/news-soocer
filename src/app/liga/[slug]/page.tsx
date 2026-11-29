import { ArticleCard } from "@/components/ArticleCard";
import { StandingsTable } from "@/components/StandingsTable";
import { getLeagues, getPublishedArticles } from "@/services/news-service";
import { getStandings } from "@/services/match-service";

export const dynamic = "force-dynamic";

export default async function LeaguePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [leagues, articles, standings] = await Promise.all([
    getLeagues(),
    getPublishedArticles({ leagueSlug: slug, limit: 20 }),
    getStandings(slug),
  ]);

  const currentLeague = leagues.find((l) => l.slug === slug);
  const leagueTitle = currentLeague?.name ?? slug.replace(/-/g, " ").toUpperCase();

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Berita {leagueTitle}</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            Kabar terkini, hasil laga, dan analisis seputar {leagueTitle}.
          </p>
        </div>

        {articles.length === 0 ? (
          <p className="rounded-[14px] border p-6 text-sm" style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-default)", color: "var(--text-muted)" }}>
            Belum ada artikel terpublikasi untuk liga ini.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="grid" />
            ))}
          </div>
        )}
      </div>

      <aside className="lg:col-span-4">
        <StandingsTable rows={standings} title={`Klasemen ${leagueTitle}`} />
      </aside>
    </div>
  );
}
