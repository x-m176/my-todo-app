import { prisma } from "@/app/_lib/prisma";
import { todoFields, toTodo } from "@/app/_lib/todo-fields";
import { getUserId } from "@/lib/supabase/server";

export type Todo = {
  id: string;
  title: string;
  isCompleted: boolean;
  /** YYYY-MM-DD。期日がなければ null */
  dueDate: string | null;
  createdAt: string;
};

export type GetTodosResponse = { todos: Todo[] };

export type CreateTodoRequest = { title: string };
export type CreateTodoResponse = { todo: Todo };

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const todos = await prisma.todo.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: todoFields,
  });

  return Response.json({
    todos: todos.map(toTodo),
  } satisfies GetTodosResponse);
}

export async function POST(request: Request) {
  const userId = await getUserId();
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: Partial<CreateTodoRequest> | null = await request
    .json()
    .catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) {
    return Response.json({ error: "title is required" }, { status: 400 });
  }

  const todo = await prisma.todo.create({
    data: { userId, title },
    select: todoFields,
  });

  return Response.json({ todo: toTodo(todo) } satisfies CreateTodoResponse, {
    status: 201,
  });
}
