import type { Metadata } from "next";

import { ContactForm } from "@/components/cart/ContactForm";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Обратная связь",
  description: "Сообщение сотрудникам магазина. Ответ придёт на указанную почту.",
  path: "/feedback",
});

export default function FeedbackPage() {
  return <ContactForm kind="feedback" />;
}
