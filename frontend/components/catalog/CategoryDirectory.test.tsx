import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CategoryDirectory } from "@/components/catalog/CategoryDirectory";

describe("CategoryDirectory", () => {
  it("lists catalog sections", () => {
    render(
      <CategoryDirectory
        categories={[{ slug: "pens", name: "Ручки", children: [] }]}
      />,
    );
    expect(screen.getByText("Все разделы")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ручки" })).toHaveAttribute("href", "/catalog/pens");
  });
});
