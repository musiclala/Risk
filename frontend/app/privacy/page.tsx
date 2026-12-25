import type { Metadata } from "next";

import { CmsArticle, cmsMetadata, loadPage } from "@/components/cms/CmsPage";

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("privacy", "Политика обработки персональных данных");
}

export default async function PrivacyPage() {
  return <CmsArticle page={await loadPage("privacy", "Политика обработки персональных данных")} />;
}
