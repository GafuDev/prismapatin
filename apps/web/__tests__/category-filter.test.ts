/**
 * category-filter.test.ts — Pruebas unitarias para filtrado de actividades por categoría.
 */
import { describe, it, expect } from "vitest";

interface FilterableItem {
  id: string;
  name: string;
  category?: "TRAINING" | "TECHNIQUE" | "OTHER";
}

function filterItemsByCategory<T extends FilterableItem>(items: T[], category: string): T[] {
  if (category === "ALL") return items;
  return items.filter((item) => (item.category ?? "OTHER") === category);
}

describe("V2.12E Category Filter", () => {
  const sampleItems: FilterableItem[] = [
    { id: "1", name: "HIIT Piernas", category: "TRAINING" },
    { id: "2", name: "Técnica Trompos", category: "TECHNIQUE" },
    { id: "3", name: "Core Express", category: "TRAINING" },
    { id: "4", name: "Flexibilidad General", category: "OTHER" },
    { id: "5", name: "Sin categoría explícita" }, // Default a OTHER
  ];

  it("1. Filtrar por 'TRAINING' retorna solo elementos con categoría TRAINING", () => {
    const result = filterItemsByCategory(sampleItems, "TRAINING");
    expect(result).toHaveLength(2);
    expect(result.map((i) => i.name)).toEqual(["HIIT Piernas", "Core Express"]);
  });

  it("2. Filtrar por 'TECHNIQUE' retorna solo elementos con categoría TECHNIQUE", () => {
    const result = filterItemsByCategory(sampleItems, "TECHNIQUE");
    expect(result).toHaveLength(1);
    expect(result[0]?.name).toBe("Técnica Trompos");
  });

  it("3. Filtrar por 'ALL' retorna todos los elementos", () => {
    const result = filterItemsByCategory(sampleItems, "ALL");
    expect(result).toHaveLength(5);
  });
});
