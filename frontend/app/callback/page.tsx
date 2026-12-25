import type { Metadata } from "next";

import { ContactForm } from "@/components/cart/ContactForm";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Заказать звонок",
  description: "Оставьте имя и телефон — перезвоним.",
  path: "/callback",
});

export default function CallbackPage() {
  return <ContactForm kind="callback" />;
}
