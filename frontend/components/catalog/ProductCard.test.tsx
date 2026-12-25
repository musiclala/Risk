import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductGrid } from "@/components/catalog/ProductGrid";

const product = {
  slug: "ruchka",
  name: "Ручка Brauberg",
  vendor_code: "229075",
  manufacturer: "Brauberg",
  image_url: null,
  price_on_request: true,
};

describe("ProductCard", () => {
  it("shows sku and add-to-cart without price text", () => {
    render(<ProductCard product={product} />);
    expect(screen.queryByText(/Цена по запросу/i)).not.toBeInTheDocument();
    expect(screen.getByText("Арт. 229075")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "В корзину" })).toBeEnabled();
  });
});

describe("ProductGrid", () => {
  it("renders empty catalog message", () => {
    render(<ProductGrid products={[]} />);
    expect(screen.getByText(/Товары не найдены/)).toBeInTheDocument();
  });
});
