"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, X } from "lucide-react";
import type { LeagueView } from "@/services/news-service";

interface NavbarProps {
  siteName: string;
  leagues: LeagueView[];
}

export function Navbar({ siteName, leagues }: NavbarProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setMenuOpen(false);
    setSearchOpen(false);
    router.push(`/cari?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white">
      {/* Top Monocle-style cream utility strip */}
      <div
        className="border-b text-[11px] font-ui uppercase tracking-[0.1em]"
        style={{
          backgroundColor: "var(--surface-neutral-primary)",
          borderColor: "var(--border-secondary)",
          color: "var(--text-secondary)",
        }}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-1.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-black">
              <span
                className="h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ backgroundColor: "var(--accent-live)" }}
              />
              MATCHDAY BRIEFING
            </span>
            <span className="hidden sm:inline">Edisi Sepakbola Indonesia &amp; Eropa</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/pertandingan" className="hover:text-black transition-colors">
              Jadwal
            </Link>
            <Link href="/klasemen" className="hover:text-black transition-colors">
              Klasemen
            </Link>
            <Link href="/admin" className="hover:text-black transition-colors">
              CMS
            </Link>
          </div>
        </div>
      </div>

      {/* Centered Masthead Row */}
      <div className="border-b" style={{ borderColor: "var(--border-primary)" }}>
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Left: Hamburger (mobile) / Quick Search (desktop) */}
          <div className="flex w-28 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              className="group flex h-8 w-8 flex-col items-start justify-center gap-1.5 lg:hidden"
            >
              <span
                className={`h-[1.5px] w-6 bg-black transition-transform duration-300 ${
                  menuOpen ? "translate-y-[4.5px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-[1.5px] w-6 bg-black transition-transform duration-300 ${
                  menuOpen ? "-translate-y-[4.5px] -rotate-45" : ""
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Cari berita"
              className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-black hover:opacity-70 transition-opacity"
            >
              {searchOpen ? <X className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5" />}
              <span>{searchOpen ? "Tutup" : "Cari"}</span>
            </button>
          </div>

          {/* Center Masthead */}
          <Link
            href="/"
            className="font-serif-editorial text-2xl sm:text-4xl font-bold tracking-[-0.03em] text-black uppercase"
          >
            {siteName}
          </Link>

          {/* Right: Accent Pill / Mobile Search */}
          <div className="flex w-28 items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Buka pencarian"
              className="p-1.5 text-black lg:hidden"
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              href="/pertandingan"
              className="hidden sm:inline-block px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-black transition-colors"
              style={{ backgroundColor: "var(--brand-yellow)" }}
            >
              Skor Live
            </Link>
          </div>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div
          className="border-b py-3 animate-editorial"
          style={{
            backgroundColor: "var(--surface-secondary)",
            borderColor: "var(--border-secondary)",
          }}
        >
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-[720px] items-center gap-3 px-4"
          >
            <Search className="h-4 w-4 text-black shrink-0" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik topik, klub, atau nama pemain..."
              aria-label="Cari berita sepakbola"
              className="w-full bg-transparent py-1 text-sm text-black placeholder:text-neutral-500 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-black px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white hover:bg-neutral-800 transition-colors"
            >
              Cari
            </button>
          </form>
        </div>
      )}

      {/* Desktop Category Navigation Bar */}
      <nav
        aria-label="Navigasi Kategori"
        className="hidden border-b lg:block"
        style={{ borderColor: "var(--border-secondary)" }}
      >
        <div className="mx-auto flex max-w-[1320px] items-center justify-center gap-7 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.11em] text-black">
          <Link href="/" className="editorial-link-underline py-0.5">
            Beranda
          </Link>
          {leagues.map((l) => (
            <Link
              key={l.slug}
              href={`/liga/${l.slug}`}
              className="editorial-link-underline py-0.5 whitespace-nowrap"
            >
              {l.name}
            </Link>
          ))}
          <Link href="/pertandingan" className="editorial-link-underline py-0.5">
            Pertandingan
          </Link>
          <Link href="/klasemen" className="editorial-link-underline py-0.5">
            Klasemen
          </Link>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className="border-b bg-white px-4 py-5 lg:hidden animate-editorial"
          style={{ borderColor: "var(--border-primary)" }}
        >
          <div className="grid grid-cols-2 gap-3 text-xs font-semibold uppercase tracking-[0.08em]">
            <Link href="/" onClick={() => setMenuOpen(false)} className="py-1.5 border-b border-neutral-200">
              Beranda
            </Link>
            <Link href="/pertandingan" onClick={() => setMenuOpen(false)} className="py-1.5 border-b border-neutral-200">
              Pertandingan
            </Link>
            <Link href="/klasemen" onClick={() => setMenuOpen(false)} className="py-1.5 border-b border-neutral-200">
              Klasemen
            </Link>
            <Link href="/admin" onClick={() => setMenuOpen(false)} className="py-1.5 border-b border-neutral-200">
              CMS Redaksi
            </Link>
            {leagues.map((l) => (
              <Link
                key={l.slug}
                href={`/liga/${l.slug}`}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-neutral-600"
              >
                {l.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
