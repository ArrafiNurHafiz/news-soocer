import { ArticleCard } from "@/components/ArticleCard";
import { getPublishedArticles } from "@/services/news-service";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const articles = await getPublishedArticles({
    query: trimmed || undefined,
    limit: 24,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">
          {trimmed ? `Hasil Pencarian: "${trimmed}"` : "Semua Berita Sepakbola"}
        </h1>
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Ditemukan {articles.length} artikel.
        </p>
      </div>

      {articles.length === 0 ? (
        <p
          className="rounded-[14px] border p-6 text-sm"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-default)",
            color: "var(--text-muted)",
          }}
        >
          Tidak ada artikel yang cocok dengan kata kunci tersebut.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="grid" />
          ))}
        </div>
      )}
    </div>
  );
}
