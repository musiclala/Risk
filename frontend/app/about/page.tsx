import type { Metadata } from "next";

import { CmsArticle, cmsMetadata, loadPage } from "@/components/cms/CmsPage";

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("about", "О компании");
}

export default async function AboutPage() {
  return <CmsArticle page={await loadPage("about", "О компании")} />;
}
