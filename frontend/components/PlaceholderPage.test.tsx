import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PlaceholderPage } from "@/components/PlaceholderPage";

describe("PlaceholderPage", () => {
  it("shows title and default empty-state copy", () => {
    render(<PlaceholderPage title="О компании" />);
    expect(screen.getByRole("heading", { name: "О компании" })).toBeInTheDocument();
    expect(screen.getByText(/Текст страницы пока не опубликован/)).toBeInTheDocument();
  });
});
