import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { CommentSection } from "@/components/CommentSection";
import { ArticleCard } from "@/components/ArticleCard";
import { getArticleBySlug, getPublishedArticles } from "@/services/news-service";
import { htmlToParagraphs, stripHtml } from "@/services/rss-aggregator";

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
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 animate-editorial">
      <article className="lg:col-span-8">
        <div className="mx-auto max-w-[740px]">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.1em]">
            <Link
              href={`/liga/${article.leagueSlug}`}
              className="px-2.5 py-1 text-black"
              style={{ backgroundColor: "var(--brand-yellow)" }}
            >
              {article.leagueName}
            </Link>
            <span style={{ color: "var(--text-secondary)" }}>
              {new Date(article.publishedAt).toLocaleString("id-ID", {
                dateStyle: "long",
                timeStyle: "short",
              })}
            </span>
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold leading-[1.1] tracking-[-0.02em] text-black">
            {article.title}
          </h1>

          <p
            className="mt-4 border-l-2 border-black pl-4 text-lg leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {stripHtml(article.excerpt)}
          </p>

          {article.imageUrl && (
            <div className="my-7 aspect-video overflow-hidden bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="space-y-5 text-[17px] leading-[1.78] text-black">
            {htmlToParagraphs(article.content)
              .split(/\n+/)
              .map((para, i) => (
                <p key={i}>{para}</p>
              ))}
          </div>

          <div
            className="mt-10 flex items-center justify-between border-y py-4 text-xs uppercase tracking-[0.08em]"
            style={{
              backgroundColor: "var(--surface-neutral-primary)",
              borderColor: "var(--border-secondary)",
            }}
          >
            <span>
              Sumber: <strong className="text-black">{article.sourceName}</strong>
            </span>
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-black editorial-link-underline"
            >
              Baca Sumber Asli
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <CommentSection articleId={article.id} />
        </div>
      </article>

      <aside className="lg:col-span-4">
        <div className="border-t-2 border-black pt-4">
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-black">
            Berita Terkait
          </h2>
          <div>
            {relatedFiltered.map((item, idx) => (
              <ArticleCard key={item.id} article={item} variant="compact" index={idx} />
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
