import { describe, expect, it, vi } from "vitest";

import { ApiError, apiGet } from "@/lib/api";

describe("apiGet", () => {
  it("returns JSON on 200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: "ok" }),
      }),
    );
    await expect(apiGet("/api/v1/health")).resolves.toEqual({ status: "ok" });
  });

  it("throws ApiError on non-OK", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ detail: "down" }),
      }),
    );
    await expect(apiGet("/api/v1/ready")).rejects.toBeInstanceOf(ApiError);
  });
});
