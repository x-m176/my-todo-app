import type { Todo } from "@/app/api/todos/route";

export const todoFields = {
  id: true,
  title: true,
  isCompleted: true,
  dueDate: true,
  createdAt: true,
} as const;

type TodoRecord = Omit<Todo, "dueDate" | "createdAt"> & {
  dueDate: Date | null;
  createdAt: Date;
};

export function toTodo(record: TodoRecord): Todo {
  return {
    ...record,
    // 期日は UTC の 0 時で届くため、UTC のまま日付だけを取り出す
    dueDate: record.dueDate?.toISOString().slice(0, 10) ?? null,
    createdAt: record.createdAt.toISOString(),
  };
}
