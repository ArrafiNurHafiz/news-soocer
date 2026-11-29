"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

export function AdScripts() {
  const pathname = usePathname();

  // Jangan tampilkan skrip iklan di halaman CMS admin
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <Script
        id="ad-popunder"
        src="https://afders.org/1/6c83601b4b7b45c9e59946b0955d0aa5"
        strategy="afterInteractive"
        data-cfasync="false"
      />
      <Script
        id="ad-socialbar"
        src="https://bicea.org/14/c39dc8cc18507cfb03feca970b5ce275"
        strategy="afterInteractive"
        data-cfasync="false"
      />
    </>
  );
}
