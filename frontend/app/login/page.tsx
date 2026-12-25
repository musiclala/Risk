import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Вход", robots: NO_INDEX };

export default function LoginPage() {
  return <LoginForm />;
}
