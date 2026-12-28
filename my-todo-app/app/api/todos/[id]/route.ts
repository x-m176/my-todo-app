import { prisma } from "@/app/_lib/prisma";
import { getUserId } from "@/lib/supabase/server";
import type { Todo } from "../route";

export type UpdateTodoRequest = { isCompleted: boolean };
export type UpdateTodoResponse = { todo: Todo };

export type DeleteTodoResponse = { id: string };

// UUID でない id をデータベースに渡すとエラーになるため、先に確かめる
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
  if (typeof isCompleted !== "boolean") {
    return Response.json({ error: "isCompleted is required" }, { status: 400 });
  }

  const [todo] = await prisma.todo.updateManyAndReturn({
    where: { id, userId },
    data: { isCompleted },
    select: { id: true, title: true, isCompleted: true, createdAt: true },
  });
  if (!todo) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  return Response.json({
    todo: { ...todo, createdAt: todo.createdAt.toISOString() },
  } satisfies UpdateTodoResponse);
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
