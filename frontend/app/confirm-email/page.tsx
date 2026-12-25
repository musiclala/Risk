import type { Metadata } from "next";
import { Suspense } from "react";

import { ConfirmEmailView } from "@/components/auth/ConfirmEmailView";
import { NO_INDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Подтверждение email", robots: NO_INDEX };

export default function ConfirmEmailPage() {
  return (
    <Suspense fallback={<p className="px-4 py-10">Загрузка…</p>}>
      <ConfirmEmailView />
    </Suspense>
  );
}
