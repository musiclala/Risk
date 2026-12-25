import type { Metadata } from "next";

import { CartView } from "@/components/cart/CartView";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Корзина", robots: NO_INDEX };

export default function CartPage() {
  return <CartView />;
}
