import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SearchField } from "@/components/catalog/SearchField";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("SearchField", () => {
  it("opens suggestions and closes them with Escape", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          { slug: "pen", name: "Ручка Brauberg", vendor_code: "229075", manufacturer: "Brauberg" },
        ],
      })),
    );
    const user = userEvent.setup();
    render(
      <SearchField
        id="header-search"
        placeholder="Поиск по названию или артикулу"
        inputClassName="h-11 w-72"
      />,
    );
    await user.type(screen.getByRole("combobox"), "ру");
    expect(await screen.findByRole("option", { name: /Ручка Brauberg/ })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("enter opens every match for the word, not the first suggestion", async () => {
    push.mockClear();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          { slug: "folder", name: "Файл-папка", vendor_code: "100", manufacturer: "" },
        ],
      })),
    );
    const user = userEvent.setup();
    render(
      <SearchField id="header-search" placeholder="Поиск" inputClassName="h-11 w-72" />,
    );
    await user.type(screen.getByRole("combobox"), "файл");
    expect(await screen.findByRole("option", { name: /Файл-папка/ })).toBeInTheDocument();
    await user.keyboard("{Enter}");
    expect(push).toHaveBeenCalledWith(`/search?q=${encodeURIComponent("файл")}`);
    expect(push).not.toHaveBeenCalledWith("/product/folder");
  });
});
