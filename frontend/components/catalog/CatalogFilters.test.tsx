import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CatalogFilters } from "@/components/catalog/CatalogFilters";

vi.mock("next/navigation", () => ({
  usePathname: () => "/catalog",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("CatalogFilters", () => {
  it("opens mobile filter sheet", async () => {
    const user = userEvent.setup();
    render(
      <CatalogFilters
        facets={{
          manufacturers: [{ value: "Brauberg", slug: null, count: 2 }],
          categories: [{ value: "Ручки", slug: "pens", count: 2 }],
        }}
        current={{}}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Фильтры" }));
    const sheet = screen.getByRole("dialog", { name: "Фильтры" });
    expect(sheet).toBeVisible();
    expect(within(sheet).getByRole("link", { name: /Brauberg/ })).toBeInTheDocument();
  });

  it("keeps every section of the group and toggles several at once", () => {
    render(
      <CatalogFilters
        facets={{ manufacturers: [], categories: [] }}
        current={{ sections: "pens", manufacturer: "Brauberg" }}
        tree={{
          title: "Ручки",
          href: "/catalog/g/pens",
          selected: ["pens"],
          items: [
            { slug: "pens", name: "Ручки шариковые", count: 3 },
            { slug: "markers", name: "Маркеры", count: 2 },
          ],
        }}
      />,
    );
    const aside = screen.getByRole("complementary");
    expect(within(aside).getByRole("link", { name: /Ручки шариковые/ })).toHaveAttribute(
      "href",
      "/catalog/g/pens?manufacturer=Brauberg",
    );
    expect(within(aside).getByRole("link", { name: /Маркеры/ })).toHaveAttribute(
      "href",
      "/catalog/g/pens?manufacturer=Brauberg&sections=pens%2Cmarkers",
    );
    expect(within(aside).getByRole("link", { name: /выбрано 1/ })).toHaveAttribute(
      "href",
      "/catalog/g/pens?manufacturer=Brauberg",
    );
  });
});
