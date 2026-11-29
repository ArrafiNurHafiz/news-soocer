import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CommentSection } from "@/components/CommentSection";
import { ArticleCard } from "@/components/ArticleCard";
import { getArticleBySlug, getPublishedArticles } from "@/services/news-service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };

  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      publishedTime: article.publishedAt,
      images: article.imageUrl ? [{ url: article.imageUrl }] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, related] = await Promise.all([
    getArticleBySlug(slug),
    getPublishedArticles({ limit: 5 }),
  ]);

  if (!article) notFound();

  const relatedFiltered = related.filter((a) => a.slug !== article.slug).slice(0, 4);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <article className="lg:col-span-8">
        <div className="mx-auto max-w-[720px]">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium">
            <Link
              href={`/liga/${article.leagueSlug}`}
              className="rounded-[6px] px-2.5 py-1 font-semibold text-white"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              {article.leagueName}
            </Link>
            <span style={{ color: "var(--text-muted)" }}>
              {new Date(article.publishedAt).toLocaleString("id-ID", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-tight">
            {article.title}
          </h1>

          <p className="mt-3 text-base font-medium" style={{ color: "var(--text-secondary)" }}>
            {article.excerpt}
          </p>

          {article.imageUrl && (
            <div className="my-6 aspect-video overflow-hidden rounded-[14px] bg-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="space-y-4 text-base leading-[1.7]" style={{ color: "var(--text-primary)" }}>
            {article.content.split(/\n+/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

          <div
            className="mt-8 flex items-center justify-between rounded-[10px] border p-4 text-xs sm:text-sm"
            style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border-default)" }}
          >
            <span>
              Sumber: <strong>{article.sourceName}</strong>
            </span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold hover:underline"
              style={{ color: "var(--brand-primary)" }}
            >
              Baca Sumber Asli
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <CommentSection articleId={article.id} />
        </div>
      </article>

      <aside className="lg:col-span-4">
        <div
          className="rounded-[14px] border p-4"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-default)",
            boxShadow: "var(--shadow-card)",
          }}
        >
          <h2 className="mb-2 font-display text-lg font-bold">Berita Terkait</h2>
          <div>
            {relatedFiltered.map((item) => (
              <ArticleCard key={item.id} article={item} variant="compact" />
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
