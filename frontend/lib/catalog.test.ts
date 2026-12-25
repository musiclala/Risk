import { describe, expect, it } from "vitest";

import { browserMediaUrl, decodeSlug } from "@/lib/catalog";

describe("browserMediaUrl", () => {
  it("rewrites the internal API host to the public one", () => {
    expect(browserMediaUrl("http://api:8000/media/products/a.jpg")).toBe(
      "http://localhost:8000/media/products/a.jpg",
    );
    expect(browserMediaUrl(null)).toBeNull();
  });
});

describe("decodeSlug", () => {
  it("decodes percent-encoded cyrillic once or twice", () => {
    const slug = "штрих-корректор-ручка";
    const encoded = encodeURIComponent(slug);
    expect(decodeSlug(slug)).toBe(slug);
    expect(decodeSlug(encoded)).toBe(slug);
    expect(decodeSlug(encodeURIComponent(encoded))).toBe(slug);
  });
});
