import { prisma } from "@/app/_lib/prisma";
import { todoFields, toTodo } from "@/app/_lib/todo-fields";
import { getUserId } from "@/lib/supabase/server";
import type { Todo } from "../route";

/** 送られた項目だけを更新する。dueDate は YYYY-MM-DD で、null なら期日を消す */
export type UpdateTodoRequest = {
  isCompleted?: boolean;
  dueDate?: string | null;
};
export type UpdateTodoResponse = { todo: Todo };

export type DeleteTodoResponse = { id: string };

// UUID でない id をデータベースに渡すとエラーになるため、先に確かめる
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// 2026-02-30 のような実在しない日付は、変換すると別の日付になるか失敗する
function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export async function PATCH(
  request: Request,
  { params }: RouteContext<"/api/todos/[id]">,
) {
  const userId = await getUserId();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const body: Partial<UpdateTodoRequest> | null = await request
    .json()
    .catch(() => null);
  const isCompleted = body?.isCompleted;
  const dueDate = body?.dueDate;
  if (isCompleted === undefined && dueDate === undefined) {
    return Response.json(
      { error: "isCompleted or dueDate is required" },
      { status: 400 },
    );
  }
  if (isCompleted !== undefined && typeof isCompleted !== "boolean") {
    return Response.json(
      { error: "isCompleted must be a boolean" },
      { status: 400 },
    );
  }
  if (dueDate !== undefined && dueDate !== null && !isValidDate(dueDate)) {
    return Response.json(
      { error: "dueDate must be a valid YYYY-MM-DD date or null" },
      { status: 400 },
    );
  }

  const [todo] = await prisma.todo.updateManyAndReturn({
    where: { id, userId },
    // undefined の項目は更新されない
    data: { isCompleted, dueDate: dueDate ? new Date(dueDate) : dueDate },
    select: todoFields,
  });
  if (!todo) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ todo: toTodo(todo) } satisfies UpdateTodoResponse);
}

export async function DELETE(
  _request: Request,
  { params }: RouteContext<"/api/todos/[id]">,
) {
  const userId = await getUserId();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!uuidPattern.test(id)) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const { count } = await prisma.todo.deleteMany({ where: { id, userId } });
  if (count === 0) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({ id } satisfies DeleteTodoResponse);
}
