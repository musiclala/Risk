import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Header } from "@/components/Header";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Header", () => {
  it("renders brand and desktop catalog link", () => {
    render(<Header />);
    expect(screen.getByText("Риск")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Каталог" }).length).toBeGreaterThan(0);
    expect(screen.getByLabelText("Корзина")).toHaveAttribute("href", "/cart");
    expect(screen.queryByLabelText("Избранное")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "+7 900 000-00-00" })).not.toBeInTheDocument();
  });

  it("shows a phone link only when the number is set", () => {
    render(<Header settings={{ phone: "+7 900 000-00-00", email: "", whatsapp_url: "", telegram_url: "", metrika_id: "", metrika_enabled: false }} />);
    expect(screen.getAllByRole("link", { name: "+7 900 000-00-00" }).length).toBeGreaterThan(0);
  });

  it("opens mobile menu with catalog, login and callback", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole("button", { name: "Открыть меню" }));
    const menu = screen.getByRole("navigation", { name: "Мобильное меню" });
    expect(menu).toBeVisible();
    expect(within(menu).getByRole("link", { name: "Войти" })).toHaveAttribute("href", "/login");
    expect(within(menu).getByRole("link", { name: "Заказать звонок" })).toHaveAttribute(
      "href",
      "/callback",
    );
  });

  it("opens mobile search field", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole("button", { name: "Поиск" }));
    expect(screen.getByPlaceholderText("Название или артикул")).toBeInTheDocument();
  });
});
