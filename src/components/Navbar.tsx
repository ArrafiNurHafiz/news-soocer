"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, Trophy, X } from "lucide-react";
import type { LeagueView } from "@/services/news-service";

interface NavbarProps {
  siteName: string;
  leagues: LeagueView[];
}

export function Navbar({ siteName, leagues }: NavbarProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setMenuOpen(false);
    router.push(`/cari?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "var(--bg-header)",
        color: "var(--text-on-dark)",
        borderColor: "rgba(255,255,255,0.1)",
      }}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
          <Trophy className="h-5 w-5" style={{ color: "var(--brand-primary)" }} aria-hidden="true" />
          <span>{siteName}</span>
        </Link>

        <nav aria-label="Navigasi Utama" className="hidden items-center gap-5 text-sm font-medium lg:flex">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            Beranda
          </Link>
          {leagues.slice(0, 4).map((l) => (
            <Link
              key={l.slug}
              href={`/liga/${l.slug}`}
              className="hover:opacity-80 transition-opacity whitespace-nowrap"
            >
              {l.name}
            </Link>
          ))}
          <Link href="/pertandingan" className="hover:opacity-80 transition-opacity">
            Jadwal
          </Link>
          <Link href="/klasemen" className="hover:opacity-80 transition-opacity">
            Klasemen
          </Link>
          <Link
            href="/admin"
            className="rounded-md px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: "var(--brand-primary)", color: "var(--text-on-dark)" }}
          >
            CMS
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center relative">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari berita bola..."
              aria-label="Cari berita sepakbola"
              className="w-48 rounded-[10px] bg-white/10 pl-3 pr-8 py-1.5 text-sm placeholder:text-slate-300 focus:outline-none focus-visible:ring-2"
            />
            <button
              type="submit"
              aria-label="Mulai pencarian"
              className="absolute right-2 text-slate-300 hover:text-white"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            className="rounded-md p-2 lg:hidden hover:bg-white/10"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-white/10 px-4 py-4 lg:hidden space-y-3">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari berita bola..."
              aria-label="Cari berita sepakbola"
              className="flex-1 rounded-[10px] bg-white/10 px-3 py-2 text-sm placeholder:text-slate-300"
            />
            <button
              type="submit"
              className="rounded-[10px] px-3 py-2 text-sm font-semibold"
              style={{ backgroundColor: "var(--brand-primary)" }}
            >
              Cari
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <Link href="/" onClick={() => setMenuOpen(false)} className="py-1.5">
              Beranda
            </Link>
            <Link href="/pertandingan" onClick={() => setMenuOpen(false)} className="py-1.5">
              Jadwal & Skor
            </Link>
            <Link href="/klasemen" onClick={() => setMenuOpen(false)} className="py-1.5">
              Klasemen
            </Link>
            <Link href="/admin" onClick={() => setMenuOpen(false)} className="py-1.5">
              CMS Admin
            </Link>
            {leagues.map((l) => (
              <Link
                key={l.slug}
                href={`/liga/${l.slug}`}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-slate-300"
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
