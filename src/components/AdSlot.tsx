"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const NATIVE_CONTAINER_ID = "container-004eec913c20f33909f4b806874f5d21";
const NATIVE_SCRIPT_SRC = "https://bicea.org/21/004eec913c20f33909f4b806874f5d21";
const BANNER_SCRIPT_SRC = "https://bicea.org/22/713567e96f7abb0972c63e29d385ddaf";
const SMARTLINK_URL = "https://arwf.org/4/51e3746f2906948a0b20f1085472ed08";

declare global {
  interface Window {
    atOptions?: {
      key: string;
      format: string;
      height: number;
      width: number;
      params: Record<string, unknown>;
    };
  }
}

export function AdPlacements() {
  const pathname = usePathname();
  const bannerRef = useRef<HTMLDivElement>(null);
  const nativeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    const bannerEl = bannerRef.current;
    if (bannerEl && !bannerEl.querySelector('script[data-ad-slot="banner-468"]')) {
      window.atOptions = {
        key: "713567e96f7abb0972c63e29d385ddaf",
        format: "iframe",
        height: 60,
        width: 468,
        params: {},
      };
      const bannerScript = document.createElement("script");
      bannerScript.src = BANNER_SCRIPT_SRC;
      bannerScript.setAttribute("data-cfasync", "false");
      bannerScript.setAttribute("data-ad-slot", "banner-468");
      bannerEl.appendChild(bannerScript);
    }

    const nativeEl = nativeRef.current;
    if (nativeEl && !nativeEl.querySelector('script[data-ad-slot="native-banner"]')) {
      const nativeScript = document.createElement("script");
      nativeScript.src = NATIVE_SCRIPT_SRC;
      nativeScript.async = true;
      nativeScript.setAttribute("fetchpriority", "high");
      nativeScript.setAttribute("data-cfasync", "false");
      nativeScript.setAttribute("data-ad-slot", "native-banner");
      nativeEl.appendChild(nativeScript);
    }
  }, [pathname]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <aside aria-label="Iklan" className="mt-10 space-y-6 border-t pt-6" style={{ borderColor: "var(--border-secondary)" }}>
      <div className="flex flex-col items-center gap-3">
        <div ref={bannerRef} className="flex min-h-[60px] w-full max-w-[468px] items-center justify-center overflow-x-auto" />
        <a
          href={SMARTLINK_URL}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="text-[11px] font-semibold uppercase tracking-[0.1em] text-black editorial-link-underline"
        >
          Info &amp; Penawaran Partner →
        </a>
      </div>
      <div ref={nativeRef}>
        <div id={NATIVE_CONTAINER_ID} />
      </div>
    </aside>
  );
}
