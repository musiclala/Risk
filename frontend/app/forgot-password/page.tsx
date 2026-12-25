import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Сброс пароля", robots: NO_INDEX };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
