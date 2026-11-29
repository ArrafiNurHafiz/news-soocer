import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getPublishedArticles } from "@/services/news-service";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage() {
  const admin = await requireAdmin();

  if (!admin.ok) {
    return (
      <div
        className="mx-auto max-w-lg rounded-[14px] border p-6 text-center space-y-4"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-default)",
        }}
      >
        <h1 className="font-display text-2xl font-extrabold">Akses CMS Terbatas</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Halaman ini hanya dapat diakses oleh Admin/Editor terdaftar pada variabel{" "}
          <code>ADMIN_EMAILS</code>.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            href="/api/auth/signin"
            className="rounded-[10px] px-4 py-2 text-sm font-semibold text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            Login Admin
          </Link>
          <Link
            href="/"
            className="rounded-[10px] border px-4 py-2 text-sm font-semibold"
            style={{ borderColor: "var(--border-default)" }}
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const articles = await getPublishedArticles({ limit: 20 });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Panel CMS Redaksi</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Masuk sebagai {admin.email}. Kelola artikel, sumber RSS agregator, dan integrasi AI Agent FB.
          </p>
        </div>
        <div className="flex gap-2 text-xs font-semibold">
          <span
            className="rounded-[6px] px-3 py-1.5 text-white"
            style={{ backgroundColor: "var(--brand-primary)" }}
          >
            API Agent: /api/v1/agent/candidates
          </span>
          <Link
            href="/feed.xml"
            className="rounded-[6px] border px-3 py-1.5"
            style={{ borderColor: "var(--border-default)" }}
          >
            RSS Feed
          </Link>
        </div>
      </div>

      <div
        className="overflow-hidden rounded-[14px] border"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-default)",
        }}
      >
        <table className="w-full text-left text-sm">
          <thead>
            <tr style={{ backgroundColor: "var(--bg-subtle)", color: "var(--text-secondary)" }}>
              <th className="px-4 py-3">Judul Artikel</th>
              <th className="px-4 py-3">Liga</th>
              <th className="px-4 py-3">Sumber</th>
              <th className="px-4 py-3">Tanggal</th>
            </tr>
          </thead>
          <tbody>
            {articles.map((a) => (
              <tr key={a.id} className="border-t" style={{ borderColor: "var(--border-default)" }}>
                <td className="px-4 py-3 font-medium">
                  <Link href={`/berita/${a.slug}`} className="hover:underline">
                    {a.title}
                  </Link>
                </td>
                <td className="px-4 py-3 text-xs">{a.leagueName}</td>
                <td className="px-4 py-3 text-xs">{a.sourceName}</td>
                <td className="px-4 py-3 text-xs tabular-nums">
                  {new Date(a.publishedAt).toLocaleDateString("id-ID")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
