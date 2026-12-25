import type { IconName } from "@/components/ui/Icon";
import type { CategoryNode, CategoryRef, FacetValue, SectionTree } from "@/lib/catalog";

export type GroupId =
  | "paper"
  | "pens"
  | "folders"
  | "notebooks"
  | "office"
  | "art"
  | "drafting"
  | "school"
  | "print"
  | "tech"
  | "household"
  | "holiday"
  | "pack"
  | "other";

export type GroupMeta = {
  id: GroupId;
  name: string;
  short: string;
  icon: IconName;
  /** Бывшая группа 1С: в ней лежат товары всех подразделов, по ней строится лента товаров группы. */
  hub?: string;
};

export const GROUPS: GroupMeta[] = [
  { id: "office", name: "Канцелярские мелочи", short: "Офис", icon: "paperclip", hub: "Товары для офиса" },
  { id: "paper", name: "Бумага", short: "Бумага", icon: "paper", hub: "Бумага и бумажная продукция" },
  { id: "pens", name: "Ручки, карандаши, маркеры", short: "Ручки", icon: "pen", hub: "Ручки, карандаши, маркеры, текстовыделители" },
  { id: "folders", name: "Папки и архив", short: "Папки", icon: "folder", hub: "Папки, файлы, архивация" },
  { id: "notebooks", name: "Тетради, блокноты, стикеры", short: "Тетради", icon: "notebook", hub: "Тетради, блокноты, книжки" },
  { id: "school", name: "Школа", short: "Школа", icon: "school", hub: "Школьные товары" },
  { id: "art", name: "Творчество и рисование", short: "Творчество", icon: "palette", hub: "Товары для творчества" },
  { id: "drafting", name: "Черчение и измерение", short: "Черчение", icon: "ruler", hub: "Товары для черчения" },
  { id: "tech", name: "Техника и расходники", short: "Техника", icon: "device" },
  { id: "print", name: "Печати и штампы", short: "Печати", icon: "stamp", hub: "Печати, штампы, датеры" },
  { id: "household", name: "Хозтовары и уборка", short: "Хозтовары", icon: "broom", hub: "Хозяйственные товары" },
  { id: "holiday", name: "Праздники и награды", short: "Праздники", icon: "gift", hub: "Праздничная и поздравительная продукция" },
  { id: "pack", name: "Упаковка и конверты", short: "Упаковка", icon: "box", hub: "Материалы для упаковки и прошивки документов" },
  { id: "other", name: "Прочее", short: "Прочее", icon: "dots" },
];

/** Порядок важен: побеждает первое совпадение подстроки в названии раздела. */
const RULES: [string, GroupId][] = [
  ["бумага цветная для печати", "paper"],
  ["папк", "folders"],
  ["клей-карандаш", "office"],
  ["губка-стиратель", "office"],
  ["для бумаг", "office"],
  ["штрих", "office"],
  ["подставка для книг", "office"],
  ["доска для лепки", "art"],
  ["обложка для книг", "school"],
  ["алфавитные книжки", "school"],
  ["пакет подарочный", "holiday"],
  ["магнит подарочный", "holiday"],
  ["бумага туалетная", "household"],
  ["полотенца", "household"],
  ["губки для мытья", "household"],
  ["мыло", "household"],
  ["моющие", "household"],
  ["мусор", "household"],
  ["перчатки", "household"],
  ["уборк", "household"],
  ["освежитель", "household"],
  ["салфетки", "household"],
  ["посуда", "household"],
  ["хозяйствен", "household"],
  ["оргтехник", "tech"],
  ["картридж", "tech"],
  ["тонер", "tech"],
  ["з/части", "tech"],
  ["кабель", "tech"],
  ["мышь", "tech"],
  ["флеш", "tech"],
  ["удлинитель", "tech"],
  ["фильтр сетевой", "tech"],
  ["элемент питания", "tech"],
  ["калькулятор", "tech"],
  ["компьютер", "tech"],
  ["маркер для cd", "tech"],
  ["диск", "tech"],
  ["ламинир", "tech"],
  ["переплет", "tech"],
  ["датер", "print"],
  ["печат", "print"],
  ["штамп", "print"],
  ["штемпел", "print"],
  ["оснастка", "print"],
  ["валентин", "holiday"],
  ["шары", "holiday"],
  ["грамот", "holiday"],
  ["диплом", "holiday"],
  ["благодар", "holiday"],
  ["сертификат", "holiday"],
  ["свидетельство", "holiday"],
  ["открытк", "holiday"],
  ["наград", "holiday"],
  ["праздн", "holiday"],
  ["наклейк", "holiday"],
  ["рамк", "holiday"],
  ["фотоальбом", "holiday"],
  ["конверт", "pack"],
  ["пакет", "pack"],
  ["упаковк", "pack"],
  ["нитки", "pack"],
  ["шпагат", "pack"],
  ["подшивки", "pack"],
  ["шило", "pack"],
  ["школ", "school"],
  ["ранец", "school"],
  ["пенал", "school"],
  ["мешок для обуви", "school"],
  ["счетные", "school"],
  ["плакат", "school"],
  ["расписание", "school"],
  ["предметная", "school"],
  ["черчен", "drafting"],
  ["чертеж", "drafting"],
  ["масштабно", "drafting"],
  ["циркул", "drafting"],
  ["транспортир", "drafting"],
  ["треугольник", "drafting"],
  ["линейк", "drafting"],
  ["маркер", "pens"],
  ["карандаши акварельные", "art"],
  ["карандаши цветные", "art"],
  ["бумага цветная", "art"],
  ["творч", "art"],
  ["рисован", "art"],
  ["гуашь", "art"],
  ["краск", "art"],
  ["кисти", "art"],
  ["пластилин", "art"],
  ["лепк", "art"],
  ["пастель", "art"],
  ["мелки", "art"],
  ["палитр", "art"],
  ["раскраск", "art"],
  ["фломастер", "art"],
  ["непроливайка", "art"],
  ["картон", "art"],
  ["фартук", "art"],
  ["ручк", "pens"],
  ["ручек", "pens"],
  ["карандаш", "pens"],
  ["текстовыдел", "pens"],
  ["стерж", "pens"],
  ["линер", "pens"],
  ["грифел", "pens"],
  ["письменн", "pens"],
  ["точилк", "pens"],
  ["ластик", "pens"],
  ["тетрад", "notebooks"],
  ["блокнот", "notebooks"],
  ["ежедневник", "notebooks"],
  ["планинг", "notebooks"],
  ["книг", "notebooks"],
  ["журнал", "notebooks"],
  ["дневник", "notebooks"],
  ["сменный блок", "notebooks"],
  ["блок-куб", "notebooks"],
  ["для заметок", "notebooks"],
  ["стикер", "notebooks"],
  ["закладк", "notebooks"],
  ["календар", "notebooks"],
  ["личная карточка", "notebooks"],
  ["2024", "notebooks"],
  ["бумаг", "paper"],
  ["калька", "paper"],
  ["чековая", "paper"],
  ["файл", "folders"],
  ["регистратор", "folders"],
  ["архив", "folders"],
  ["разделитель", "folders"],
  ["портфолио", "folders"],
  ["визитниц", "folders"],
  ["паспорт", "folders"],
  ["карман", "folders"],
  ["скреп", "office"],
  ["степлер", "office"],
  ["скоб", "office"],
  ["клей", "office"],
  ["коррект", "office"],
  ["штрих", "office"],
  ["кнопк", "office"],
  ["булавк", "office"],
  ["зажим", "office"],
  ["резинк", "office"],
  ["ножниц", "office"],
  ["нож", "office"],
  ["лезви", "office"],
  ["дырокол", "office"],
  ["лоток", "office"],
  ["лотки", "office"],
  ["латок", "office"],
  ["подставк", "office"],
  ["органайзер", "office"],
  ["диспенсер", "office"],
  ["бейдж", "office"],
  ["доск", "office"],
  ["информационное", "office"],
  ["офис", "office"],
  ["лупа", "office"],
  ["бирки", "office"],
  ["увлажнения", "office"],
  ["подложка", "office"],
];

export function groupIdFor(name: string): GroupId {
  const lower = name.toLowerCase();
  for (const [keyword, id] of RULES) {
    if (lower.includes(keyword)) return id;
  }
  return "other";
}

export type CatalogGroup = GroupMeta & {
  hubCategory?: CategoryRef;
  categories: CategoryRef[];
};

function flatten(nodes: CategoryNode[]): CategoryRef[] {
  return nodes.flatMap((node) => [{ slug: node.slug, name: node.name }, ...flatten(node.children ?? [])]);
}

export function groupCategories(nodes: CategoryNode[]): CatalogGroup[] {
  const groups = new Map<GroupId, CatalogGroup>(GROUPS.map((meta) => [meta.id, { ...meta, categories: [] }]));
  for (const category of flatten(nodes)) {
    const group = groups.get(groupIdFor(category.name))!;
    if (group.hub && category.name === group.hub && !group.hubCategory) {
      group.hubCategory = category;
      continue;
    }
    group.categories.push(category);
  }
  for (const group of groups.values()) {
    group.categories.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }
  return GROUPS.map((meta) => groups.get(meta.id)!).filter((group) => group.categories.length > 0 || group.hubCategory);
}

export function findGroupOfCategory(groups: CatalogGroup[], slug: string): CatalogGroup | undefined {
  return groups.find(
    (group) => group.hubCategory?.slug === slug || group.categories.some((category) => category.slug === slug),
  );
}

export function groupHref(id: GroupId): string {
  return `/catalog/g/${id}`;
}

export function categoryHref(slug: string): string {
  return `/catalog/${slug}`;
}

export function sectionTree(group: CatalogGroup, facets: FacetValue[], selected: string[]): SectionTree {
  const counts = new Map(facets.map((item) => [item.slug, item.count]));
  return {
    title: group.name,
    href: groupHref(group.id),
    items: group.categories.map((category) => ({
      slug: category.slug,
      name: category.name,
      count: counts.get(category.slug) ?? 0,
    })),
    selected,
  };
}

/** Где искать товары группы: в разделе-хабе из 1С или, если его нет, во всех разделах группы. */
export function groupScope(group: CatalogGroup, selected: string[]): { category?: string; sections?: string[] } {
  if (group.hubCategory) return { category: group.hubCategory.slug, sections: selected };
  return { sections: selected.length ? selected : group.categories.map((category) => category.slug) };
}
