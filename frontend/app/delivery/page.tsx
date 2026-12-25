import type { Metadata } from "next";

import { CmsArticle, cmsMetadata, loadPage } from "@/components/cms/CmsPage";

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("delivery", "Доставка");
}

export default async function DeliveryPage() {
  return <CmsArticle page={await loadPage("delivery", "Доставка")} />;
}
