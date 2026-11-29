import Link from "next/link";
import type { ArticleView } from "@/services/news-service";
import { stripHtml } from "@/services/rss-aggregator";

interface ArticleCardProps {
  article: ArticleView;
  variant?: "hero" | "grid" | "compact";
  index?: number;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ArticleCard({ article, variant = "grid", index }: ArticleCardProps) {
  if (variant === "hero") {
    return (
      <article className="group animate-editorial">
        <Link href={`/berita/${article.slug}`} className="block">
          {article.imageUrl && (
            <div className="aspect-[16/10] w-full overflow-hidden bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.title}
                className="editorial-img-zoom h-full w-full object-cover"
              />
            </div>
          )}
          <div className="pt-4">
            <div className="mb-2 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.1em]">
              <span
                className="px-2 py-0.5 text-black"
                style={{ backgroundColor: "var(--brand-yellow)" }}
              >
                {article.leagueName}
              </span>
              <span style={{ color: "var(--text-secondary)" }}>
                {article.sourceName} · {formatDate(article.publishedAt)}
              </span>
            </div>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold leading-[1.12] tracking-[-0.02em] text-black">
              <span className="editorial-link-underline">{article.title}</span>
            </h2>
            <p
              className="mt-3 max-w-2xl text-base leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              {stripHtml(article.excerpt)}
            </p>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "compact") {
    const numLabel = typeof index === "number" ? String(index + 1).padStart(2, "0") : null;
    return (
      <article
        className="group border-b py-4 first:pt-0 last:border-b-0"
        style={{ borderColor: "var(--border-secondary)" }}
      >
        <Link href={`/berita/${article.slug}`} className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
              {numLabel && (
                <span className="tabular-nums text-black">{numLabel}</span>
              )}
              <span style={{ color: "var(--text-secondary)" }}>{article.leagueName}</span>
            </div>
            <h3 className="font-serif-editorial text-lg font-medium leading-[1.25] text-black">
              <span className="editorial-link-underline">{article.title}</span>
            </h3>
            <span
              className="mt-1.5 block text-[11px] uppercase tracking-[0.06em]"
              style={{ color: "var(--text-secondary)" }}
            >
              {formatDate(article.publishedAt)}
            </span>
          </div>
          {article.imageUrl && (
            <div className="h-20 w-24 shrink-0 overflow-hidden bg-neutral-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.title}
                className="editorial-img-zoom h-full w-full object-cover"
              />
            </div>
          )}
        </Link>
      </article>
    );
  }

  return (
    <article className="group flex flex-col border-b pb-5" style={{ borderColor: "var(--border-secondary)" }}>
      <Link href={`/berita/${article.slug}`} className="flex flex-1 flex-col">
        {article.imageUrl && (
          <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.title}
              className="editorial-img-zoom h-full w-full object-cover"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col pt-3.5">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.1em]">
            <span className="text-black">{article.leagueName}</span>
            <span style={{ color: "var(--text-secondary)" }}>{formatDate(article.publishedAt)}</span>
          </div>
          <h3 className="font-serif-editorial text-xl font-medium leading-[1.22] tracking-[-0.01em] text-black">
            <span className="editorial-link-underline">{article.title}</span>
          </h3>
          <p
            className="mt-2 line-clamp-2 text-sm leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {stripHtml(article.excerpt)}
          </p>
        </div>
      </Link>
    </article>
  );
}
