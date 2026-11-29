import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdScripts } from "@/components/AdScripts";
import { AdPlacements } from "@/components/AdSlot";
import { getLeagues } from "@/services/news-service";

const serif = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Raps News";

export const metadata: Metadata = {
  title: {
    default: `${siteName} — Berita Sepakbola Indonesia & Eropa`,
    template: `%s | ${siteName}`,
  },
  description:
    "Raps News adalah portal berita sepakbola global & Liga Indonesia dengan laporan real-time, jadwal pertandingan, dan klasemen liga.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const leagues = await getLeagues();

  return (
    <html lang="id" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar siteName={siteName} leagues={leagues} />
        <main className="flex-1 mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
          <AdPlacements />
        </main>
        <Footer siteName={siteName} leagues={leagues} />
        <AdScripts />
      </body>
    </html>
  );
}
