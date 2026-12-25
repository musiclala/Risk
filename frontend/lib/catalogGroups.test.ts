import { describe, expect, it } from "vitest";

import { findGroupOfCategory, groupCategories, groupIdFor } from "@/lib/catalogGroups";

describe("groupIdFor", () => {
  it.each([
    ["Бумага офисная", "paper"],
    ["Бумага цветная для печати", "paper"],
    ["Бумага цветная", "art"],
    ["Бумага туалетная", "household"],
    ["Бумага для черчения", "drafting"],
    ["Бумага для заметок", "notebooks"],
    ["Зажим для бумаг", "office"],
    ["Лотки для бумаг", "office"],
    ["Папка-конверт на кнопке", "folders"],
    ["Крафт-конверт", "pack"],
    ["Пакет подарочный", "holiday"],
    ["Маркер-краска", "pens"],
    ["Маркер для CD/DVD", "tech"],
    ["Губка-стиратель для маркерных досок", "office"],
    ["Карандаши цветные", "art"],
    ["Карандаш простой", "pens"],
    ["Наборы цветных ручек", "pens"],
    ["Мешок для обуви", "school"],
    ["Мешки для мусора", "household"],
    ["Пленка для ламинирования", "tech"],
    ["Штрих-корректор ручка", "office"],
    ["Клей-карандаш", "office"],
    ["Папки картонные для бумаг", "folders"],
    ["Обложка для паспорта", "folders"],
    ["Совсем новый раздел", "other"],
  ])("%s → %s", (name, expected) => {
    expect(groupIdFor(name)).toBe(expected);
  });
});

describe("groupCategories", () => {
  const nodes = [
    { slug: "office", name: "Товары для офиса", children: [] },
    { slug: "clips", name: "Скрепки", children: [] },
    { slug: "a4", name: "Бумага офисная", children: [] },
    { slug: "x", name: "Совсем новый раздел", children: [] },
  ];

  it("puts every category into exactly one group and pulls out the 1C hub", () => {
    const groups = groupCategories(nodes);
    const office = groups.find((group) => group.id === "office")!;
    expect(office.hubCategory?.slug).toBe("office");
    expect(office.categories.map((item) => item.slug)).toEqual(["clips"]);
    const placed = groups.flatMap((group) => [
      ...group.categories.map((item) => item.slug),
      ...(group.hubCategory ? [group.hubCategory.slug] : []),
    ]);
    expect(placed.sort()).toEqual(["a4", "clips", "office", "x"]);
    expect(findGroupOfCategory(groups, "a4")?.id).toBe("paper");
  });
});
