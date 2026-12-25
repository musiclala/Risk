import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CatalogView, SectionChips } from "@/components/catalog/CatalogView";
import { JsonLd } from "@/components/seo/JsonLd";
import { fetchCategory, fetchProducts, isNotFound } from "@/lib/catalog";
import {
  findGroupOfCategory,
  groupHref,
  groupScope,
  sectionTree,
} from "@/lib/catalogGroups";
import { loadCatalogGroups } from "@/lib/catalogNav";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Search = Promise<{
  q?: string;
  manufacturer?: string;
  sort?: string;
  page?: string;
  sections?: string;
}>;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  try {
    const { slug } = await params;
    const category = await fetchCategory(slug);
    return pageMeta({
      title: category.name,
      description: `Товары раздела «${category.name}».`,
      path: `/catalog/${category.slug}`,
    });
  } catch {
    return { title: "Каталог" };
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Search;
}) {
  const { slug } = await params;
  const query = await searchParams;
  let category;
  try {
    category = await fetchCategory(slug);
  } catch (error) {
    if (isNotFound(error)) notFound();
    throw error;
  }
  const [list, groups] = await Promise.all([
    fetchProducts({
      category: slug,
      q: query.q,
      manufacturer: query.manufacturer,
      sort: query.sort,
      page: query.page ? Number(query.page) : 1,
    }),
    loadCatalogGroups(),
  ]);
  const group = findGroupOfCategory(groups, category.slug);
  const isHub = group?.hubCategory?.slug === category.slug;
  const parents = category.breadcrumbs.filter(
    (crumb) => crumb.slug !== category.slug,
  );
  const crumbs = [
    { name: "Каталог", href: "/catalog" },
    ...(group && !isHub
      ? [{ name: group.name, href: groupHref(group.id) }]
      : []),
    ...parents.map((crumb) => ({
      name: crumb.name,
      href: `/catalog/${crumb.slug}`,
    })),
    { name: category.name },
  ];
  const children = category.children ?? [];
  const groupFacets =
    group && !isHub
      ? ((
          await fetchProducts({
            ...groupScope(group, []),
            q: query.q,
            manufacturer: query.manufacturer,
            page_size: 1,
          }).catch(() => null)
        )?.facets.categories ?? [])
      : list.facets.categories;
  const tree = group
    ? sectionTree(group, groupFacets, isHub ? [] : [category.slug])
    : undefined;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Каталог", path: "/catalog" },
          ...category.breadcrumbs.map((item) => ({
            name: item.name,
            path: `/catalog/${item.slug}`,
          })),
        ])}
      />
      <CatalogView
        title={category.name}
        icon={group?.icon}
        crumbs={crumbs}
        pathname={`/catalog/${slug}`}
        list={list}
        query={query}
        activeCategory={category.slug}
        tree={tree}
        chips={
          children.length > 0 ? (
            <SectionChips items={children} label="Подразделы" />
          ) : group ? (
            <div className="lg:hidden">
              <SectionChips
                items={[
                  ...group.categories.filter(
                    (item) => item.slug === category.slug,
                  ),
                  ...group.categories.filter(
                    (item) => item.slug !== category.slug,
                  ),
                ]}
                current={category.slug}
                label={`Разделы группы ${group.name}`}
              />
            </div>
          ) : null
        }
      />
    </>
  );
}
