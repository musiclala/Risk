export function plural(count: number, [one, few, many]: [string, string, string]): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const goods = (count: number) => `${count} ${plural(count, ["товар", "товара", "товаров"])}`;
export const sections = (count: number) => `${count} ${plural(count, ["раздел", "раздела", "разделов"])}`;
export const positions = (count: number) => `${count} ${plural(count, ["позиция", "позиции", "позиций"])}`;
