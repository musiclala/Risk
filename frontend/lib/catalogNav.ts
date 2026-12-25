import { fetchCategories } from "@/lib/catalog";
import { groupCategories, type CatalogGroup } from "@/lib/catalogGroups";

export async function loadCatalogGroups(): Promise<CatalogGroup[]> {
  try {
    return groupCategories(await fetchCategories());
  } catch {
    return [];
  }
}
