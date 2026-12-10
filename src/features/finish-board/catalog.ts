import {
  FINISHES,
  FINISH_CATEGORIES,
  type Finish,
  type FinishCategoryId,
} from "@/content/finishes";

export const MAX_BOARD_FINISHES = 24;

const FINISH_BY_ID = new Map(FINISHES.map((finish) => [finish.id, finish]));

export function isFinishId(id: string): boolean {
  return FINISH_BY_ID.has(id);
}

export function getFinish(id: string): Finish | undefined {
  return FINISH_BY_ID.get(id);
}

export function getFinishesByCategory(
  category: FinishCategoryId | "all",
): readonly Finish[] {
  if (category === "all") return FINISHES;
  return FINISHES.filter((finish) => finish.category === category);
}

export function filterKnownFinishIds(ids: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of ids) {
    if (!isFinishId(id) || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
    if (result.length >= MAX_BOARD_FINISHES) break;
  }
  return result;
}

export function categoryLabel(category: FinishCategoryId): string {
  return (
    FINISH_CATEGORIES.find((item) => item.id === category)?.label ?? category
  );
}
