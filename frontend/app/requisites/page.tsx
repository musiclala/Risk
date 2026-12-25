import type { Metadata } from "next";

import { CmsArticle, cmsMetadata, loadPage } from "@/components/cms/CmsPage";

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("requisites", "Реквизиты");
}

export default async function RequisitesPage() {
  return <CmsArticle page={await loadPage("requisites", "Реквизиты")} />;
}
