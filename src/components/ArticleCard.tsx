import Link from "next/link";
import type { ArticleView } from "@/services/news-service";

interface ArticleCardProps {
  article: ArticleView;
  variant?: "hero" | "grid" | "compact";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ArticleCard({ article, variant = "grid" }: ArticleCardProps) {
  if (variant === "hero") {
    return (
      <article
        className="group overflow-hidden rounded-[14px] border transition-shadow hover:shadow-md"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-default)",
          boxShadow: "var(--shadow-card)",
        }}
      >
        <Link href={`/berita/${article.slug}`} className="block">
          {article.imageUrl && (
            <div className="aspect-video w-full overflow-hidden bg-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
          )}
          <div className="p-5 sm:p-6">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium">
              <span
                className="rounded-[6px] px-2 py-0.5 font-semibold"
                style={{
                  backgroundColor: "var(--brand-primary)",
                  color: "var(--text-on-dark)",
                }}
              >
                {article.leagueName}
              </span>
              <span style={{ color: "var(--text-muted)" }}>{formatDate(article.publishedAt)}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight group-hover:underline">
              {article.title}
            </h2>
            <p className="mt-2 text-sm sm:text-base" style={{ color: "var(--text-secondary)" }}>
              {article.excerpt}
            </p>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="border-b py-3 last:border-b-0" style={{ borderColor: "var(--border-default)" }}>
        <Link href={`/berita/${article.slug}`} className="group block">
          <span className="text-xs font-semibold" style={{ color: "var(--brand-primary)" }}>
            {article.leagueName}
          </span>
          <h3 className="mt-0.5 font-display text-sm font-bold leading-snug group-hover:underline">
            {article.title}
          </h3>
          <span className="mt-1 block text-xs" style={{ color: "var(--text-muted)" }}>
            {formatDate(article.publishedAt)}
          </span>
        </Link>
      </article>
    );
  }

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-[14px] border transition-shadow hover:shadow-md"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-default)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <Link href={`/berita/${article.slug}`} className="flex flex-1 flex-col">
        {article.imageUrl && (
          <div className="aspect-video w-full overflow-hidden bg-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold" style={{ color: "var(--brand-primary)" }}>
              {article.leagueName}
            </span>
            <span style={{ color: "var(--text-muted)" }}>{formatDate(article.publishedAt)}</span>
          </div>
          <h3 className="font-display text-lg font-bold leading-snug group-hover:underline">
            {article.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm" style={{ color: "var(--text-secondary)" }}>
            {article.excerpt}
          </p>
        </div>
      </Link>
    </article>
  );
}
