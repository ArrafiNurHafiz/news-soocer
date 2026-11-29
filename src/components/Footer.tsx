import Link from "next/link";

export function Footer({ siteName }: { siteName: string }) {
  return (
    <footer
      className="border-t py-8 text-sm"
      style={{
        backgroundColor: "var(--bg-header)",
        color: "var(--text-on-dark)",
        borderColor: "var(--border-default)",
      }}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display font-bold">{siteName}</p>
          <p className="text-xs text-slate-300">
            Portal berita sepakbola Liga Indonesia & Eropa, lengkap dengan jadwal & klasemen.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-300">
          <Link href="/pertandingan" className="hover:text-white">
            Jadwal
          </Link>
          <Link href="/klasemen" className="hover:text-white">
            Klasemen
          </Link>
          <Link href="/feed.xml" className="hover:text-white">
            RSS Feed
          </Link>
          <Link href="/admin" className="hover:text-white">
            CMS Redaksi
          </Link>
        </div>
      </div>
    </footer>
  );
}
