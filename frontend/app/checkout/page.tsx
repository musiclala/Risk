import type { Metadata } from "next";

import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Заявка", robots: NO_INDEX };

export default function CheckoutPage() {
  return <CheckoutForm />;
}
