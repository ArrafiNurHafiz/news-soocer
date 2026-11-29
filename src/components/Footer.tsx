import Link from "next/link";
import type { LeagueView } from "@/services/news-service";

export function Footer({
  siteName,
  leagues = [],
}: {
  siteName: string;
  leagues?: LeagueView[];
}) {
  return (
    <footer
      className="mt-16 border-t py-12 text-white"
      style={{
        backgroundColor: "var(--surface-inverted)",
        borderColor: "var(--border-primary)",
      }}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/15 pb-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <p className="font-serif-editorial text-3xl font-bold uppercase tracking-[-0.02em]">
              {siteName}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-neutral-400">
              Laporan sepakbola global dan Liga Indonesia dengan kurasi editorial,
              jadwal pertandingan, dan klasemen real-time.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
              Kompetisi
            </p>
            <ul className="grid grid-cols-2 gap-2 text-xs text-neutral-200">
              {leagues.map((l) => (
                <li key={l.slug}>
                  <Link href={`/liga/${l.slug}`} className="hover:text-[#ffc500] transition-colors">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
              Edisi &amp; Layanan
            </p>
            <ul className="space-y-2 text-xs text-neutral-200">
              <li>
                <Link href="/pertandingan" className="hover:text-[#ffc500] transition-colors">
                  Jadwal &amp; Skor
                </Link>
              </li>
              <li>
                <Link href="/klasemen" className="hover:text-[#ffc500] transition-colors">
                  Klasemen Liga
                </Link>
              </li>
              <li>
                <Link href="/feed.xml" className="hover:text-[#ffc500] transition-colors">
                  RSS Feed
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#ffc500] transition-colors">
                  CMS Redaksi
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteName}. Seluruh data bersumber dari feed resmi &amp; real-time.</p>
          <p className="uppercase tracking-[0.1em]">Jakarta · London · Madrid · Milan</p>
        </div>
      </div>
    </footer>
  );
}
