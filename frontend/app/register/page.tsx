import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Регистрация", robots: NO_INDEX };

export default function RegisterPage() {
  return <RegisterForm />;
}
