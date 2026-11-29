import { describe, it, expect } from "vitest";
import {
  hashSourceUrl,
  htmlToParagraphs,
  parseRssXml,
  slugifyTitle,
  stripHtml,
} from "@/services/rss-aggregator";

describe("rss-aggregator helpers", () => {
  it("strips HTML and script tags safely", () => {
    const raw = `<p>Persib <strong>menang</strong><script>alert(1)</script> 2-0!</p>`;
    expect(stripHtml(raw)).toBe("Persib menang 2-0!");
  });

  it("converts HTML <p> and <br> blocks into clean paragraphs", () => {
    const raw = `<p>1-2 di Bernabeu!<br>Alaves menang.</p><p>Sumber: CNN Indonesia</p>`;
    expect(htmlToParagraphs(raw)).toBe("1-2 di Bernabeu!\n\nAlaves menang.\n\nSumber: CNN Indonesia");
  });

  it("generates deterministic MD5 hash for deduplication", () => {
    const h1 = hashSourceUrl("https://example.com/news/1");
    const h2 = hashSourceUrl("https://example.com/news/1");
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(32);
  });

  it("slugifies Indonesian football titles cleanly", () => {
    expect(slugifyTitle("Persib Bandung Menang 2-0!", "abc123")).toBe(
      "persib-bandung-menang-2-0-abc123"
    );
  });

  it("parses standard RSS 2.0 XML items", () => {
    const xml = `<?xml version="1.0"?>
      <rss version="2.0">
        <channel>
          <title>Bola Feed</title>
          <item>
            <title>Timnas Indonesia Siap Hadapi Laga Kualifikasi</title>
            <link>https://example.com/timnas-kualifikasi</link>
            <description><![CDATA[<p>Skuad Garuda menjalani latihan intensif.</p>]]></description>
            <pubDate>Sun, 29 Nov 2026 07:00:00 GMT</pubDate>
          </item>
        </channel>
      </rss>`;
    const items = parseRssXml(xml);
    expect(items).toHaveLength(1);
    expect(items[0].title).toBe("Timnas Indonesia Siap Hadapi Laga Kualifikasi");
    expect(items[0].link).toBe("https://example.com/timnas-kualifikasi");
    expect(items[0].excerpt).toContain("Skuad Garuda menjalani latihan intensif.");
  });
});
