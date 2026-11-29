import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AdScripts } from "@/components/AdScripts";
import { getLeagues } from "@/services/news-service";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? "Garuda & Eropa Bola";

export const metadata: Metadata = {
  title: {
    default: `${siteName} — Berita Sepakbola Indonesia & Eropa`,
    template: `%s | ${siteName}`,
  },
  description:
    "Portal berita sepakbola terkini Liga 1 Indonesia, Premier League, La Liga, Serie A, dan Champions League lengkap dengan jadwal & klasemen.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const leagues = await getLeagues();

  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable} ${mono.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar siteName={siteName} leagues={leagues} />
        <main className="flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 py-6">
          {children}
        </main>
        <Footer siteName={siteName} />
        <AdScripts />
      </body>
    </html>
  );
}
