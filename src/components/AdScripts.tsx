"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const AD_SCRIPTS = [
  {
    id: "ad-script-popunder",
    src: "https://afders.org/1/6c83601b4b7b45c9e59946b0955d0aa5",
  },
  {
    id: "ad-script-banner",
    src: "https://bicea.org/14/c39dc8cc18507cfb03feca970b5ce275",
  },
] as const;

/**
 * Menyuntikkan skrip iklan langsung ke dalam container di <body> setelah hidrasi.
 * Menghindari hoisting <script async> oleh React 19 ke <head>, karena skrip iklan
 * memakai document.currentScript & insertBefore untuk merender elemen di DOM.
 */
export function AdScripts() {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const container = containerRef.current;
    if (!container) return;

    for (const item of AD_SCRIPTS) {
      if (document.getElementById(item.id)) continue;

      const script = document.createElement("script");
      script.id = item.id;
      script.src = item.src;
      script.async = true;
      script.setAttribute("data-cfasync", "false");
      container.appendChild(script);
    }
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return <div ref={containerRef} id="ad-scripts-root" aria-hidden="true" />;
}
