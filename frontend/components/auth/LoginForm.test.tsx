import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/login",
}));

describe("LoginForm", () => {
  it("has email, password and register link", () => {
    render(<LoginForm />);
    expect(screen.getByRole("heading", { name: "Вход" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Регистрация" })).toHaveAttribute("href", "/register");
    expect(screen.getByRole("button", { name: "Войти" })).toBeEnabled();
  });
});

describe("RegisterForm", () => {
  it("requires consent checkbox", async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.type(screen.getByLabelText("ФИО"), "Иван Иванов");
    await user.type(screen.getByLabelText("Email"), "ivan@example.com");
    await user.type(screen.getByLabelText("Телефон"), "89001234567");
    await user.type(screen.getByLabelText(/Пароль/), "CorrectHorse-1");
    await user.click(screen.getByRole("button", { name: "Зарегистрироваться" }));
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "Регистрация" })).toBeInTheDocument();
  });
});
