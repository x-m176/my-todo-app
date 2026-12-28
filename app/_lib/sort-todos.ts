import type { Todo } from "@/app/api/todos/route";

export const sortOptions = [
  { key: "created-desc", label: "追加が新しい順" },
  { key: "due-asc", label: "期日が早い順" },
  { key: "due-desc", label: "期日が遅い順" },
  { key: "title-asc", label: "タスク名の昇順" },
  { key: "title-desc", label: "タスク名の降順" },
] as const;

export type SortKey = (typeof sortOptions)[number]["key"];

const titleCollator = new Intl.Collator("ja", { numeric: true });

function compareCreatedDesc(a: Todo, b: Todo) {
  return Date.parse(b.createdAt) - Date.parse(a.createdAt);
}

// 期日のない TODO は、早い順でも遅い順でも先頭に置く
function compareDueDate(a: Todo, b: Todo, direction: 1 | -1) {
  if (a.dueDate === b.dueDate) return 0;
  if (a.dueDate === null) return -1;
  if (b.dueDate === null) return 1;
  return a.dueDate < b.dueDate ? -direction : direction;
}

const comparers: Record<SortKey, (a: Todo, b: Todo) => number> = {
  "created-desc": compareCreatedDesc,
  "due-asc": (a, b) => compareDueDate(a, b, 1),
  "due-desc": (a, b) => compareDueDate(a, b, -1),
  "title-asc": (a, b) => titleCollator.compare(a.title, b.title),
  "title-desc": (a, b) => titleCollator.compare(b.title, a.title),
};

export function sortTodos(todos: Todo[], key: SortKey): Todo[] {
  return [...todos].sort(
    (a, b) => comparers[key](a, b) || compareCreatedDesc(a, b),
  );
}
