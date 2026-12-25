import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CmsArticle } from "@/components/cms/CmsPage";

const empty = {
  slug: "about",
  title: "О компании",
  body: "",
  seo_title: "",
  seo_description: "",
};

describe("CmsArticle", () => {
  it("shows placeholder when the body is empty", () => {
    render(<CmsArticle page={empty} />);
    expect(screen.getByRole("heading", { name: "О компании" })).toBeInTheDocument();
    expect(screen.getByText(/Текст страницы пока не опубликован/)).toBeInTheDocument();
  });

  it("renders sanitized html from the api", () => {
    render(<CmsArticle page={{ ...empty, body: "<p>Работаем с 2004 года</p>" }} />);
    expect(screen.getByText("Работаем с 2004 года")).toBeInTheDocument();
  });
});
