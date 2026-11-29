"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const GLOBAL_AD_SCRIPTS = [
  {
    id: "ad-script-popunder",
    src: "https://afders.org/1/ab2187872caaa8260a6cd78cc03fb1c7",
  },
  {
    id: "ad-script-socialbar",
    src: "https://bicea.org/14/1b9271958aa3d2896fa959e825e5a3c2",
  },
] as const;

/**
 * Menyuntikkan skrip iklan global (popunder & socialbar) ke dalam <body> setelah hidrasi.
 */
export function AdScripts() {
  const pathname = usePathname();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const container = containerRef.current;
    if (!container) return;

    for (const item of GLOBAL_AD_SCRIPTS) {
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
