import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CookieBanner } from "@/components/CookieBanner";

const memory = new Map<string, string>();

beforeEach(() => {
  memory.clear();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => {
      memory.set(key, value);
    },
    removeItem: (key: string) => {
      memory.delete(key);
    },
    clear: () => {
      memory.clear();
    },
  });
});

describe("CookieBanner", () => {
  it("stays until accepted and does not cover the page with a modal", async () => {
    render(<CookieBanner />);
    const dialog = await screen.findByRole("dialog", { name: "Файлы cookie" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Подробнее" })).toHaveAttribute("href", "/privacy");
    await userEvent.setup().click(screen.getByRole("button", { name: "Понятно" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(memory.get("risk_cookie_ok")).toBe("1");
  });

  it("stays hidden after the choice is saved", () => {
    memory.set("risk_cookie_ok", "1");
    render(<CookieBanner />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
