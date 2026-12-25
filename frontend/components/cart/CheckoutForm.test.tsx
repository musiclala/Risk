import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { ContactForm } from "@/components/cart/ContactForm";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

describe("CheckoutForm", () => {
  it("asks for consent before sending an order", async () => {
    const user = userEvent.setup();
    render(<CheckoutForm />);
    await user.type(screen.getByLabelText("ФИО"), "Иван Иванов");
    await user.type(screen.getByLabelText("Телефон"), "89001234567");
    await user.type(screen.getByLabelText("Email"), "ivan@example.com");
    await user.click(screen.getByRole("button", { name: "Отправить заявку" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Нужно согласие");
  });
});

describe("ContactForm", () => {
  it("requires consent for a callback", async () => {
    const user = userEvent.setup();
    render(<ContactForm kind="callback" />);
    await user.type(screen.getByLabelText("Имя"), "Анна");
    await user.type(screen.getByLabelText("Телефон"), "89001234567");
    await user.click(screen.getByRole("button", { name: "Отправить" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Нужно согласие");
  });
});
