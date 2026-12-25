import type { Metadata } from "next";

import { CmsArticle, cmsMetadata, loadPage } from "@/components/cms/CmsPage";

export async function generateMetadata(): Promise<Metadata> {
  return cmsMetadata("contacts", "Контакты");
}

export default async function ContactsPage() {
  return <CmsArticle page={await loadPage("contacts", "Контакты")} />;
}
