import type { Metadata } from "next";
import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Новый пароль", robots: NO_INDEX };

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="px-4 py-10">Загрузка…</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
