import type { Metadata } from "next";

import { CmsArticle, cmsMetadata, loadPage } from "@/components/cms/CmsPage";

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("consent", "Согласие на обработку персональных данных");
}

export default async function ConsentPage() {
  return <CmsArticle page={await loadPage("consent", "Согласие на обработку персональных данных")} />;
}
