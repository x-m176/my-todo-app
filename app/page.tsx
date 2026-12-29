"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { DueDateInput } from "@/app/_components/due-date-input";
import { LogoutButton } from "@/app/_components/logout-button";
import { sortOptions, sortTodos, type SortKey } from "@/app/_lib/sort-todos";
import type {
  CreateTodoRequest,
  CreateTodoResponse,
  GetTodosResponse,
  Todo,
} from "@/app/api/todos/route";
import type {
  DeleteTodoResponse,
  UpdateTodoRequest,
  UpdateTodoResponse,
} from "@/app/api/todos/[id]/route";
import { createClient } from "@/lib/supabase/client";

class UnauthorizedError extends Error {}

async function callApi<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: CreateTodoRequest | UpdateTodoRequest,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (response.status === 401) throw new UnauthorizedError();
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [todos, setTodos] = useState<Todo[] | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("created-desc");
  const [title, setTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    // 表示に使うだけなので、ブラウザに保存されたログイン情報から読む
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (isActive) setEmail(data.session?.user.email ?? "");
      });

    callApi<GetTodosResponse>("/api/todos")
      .then((data) => {
        if (isActive) setTodos(data.todos);
      })
      .catch((error) => {
        if (!isActive) return;
        if (error instanceof UnauthorizedError) router.replace("/login");
        else setError("TODO を読み込めませんでした。再読み込みしてください。");
      });

    return () => {
      isActive = false;
    };
  }, [router]);

  function handleError(error: unknown, message: string) {
    if (error instanceof UnauthorizedError) router.replace("/login");
    else setError(message);
  }

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsAdding(true);
    try {
      const { todo } = await callApi<CreateTodoResponse>("/api/todos", "POST", {
        title,
      });
      setTodos((current) => [todo, ...(current ?? [])]);
      setTitle("");
    } catch (error) {
      handleError(error, "TODO を追加できませんでした。");
    } finally {
      setIsAdding(false);
    }
  }

  // 処理が終わるまで、その TODO の操作を止める
  async function runForTodo(
    id: string,
    message: string,
    action: () => Promise<void>,
  ) {
    setError("");
    setPendingIds((current) => [...current, id]);
    try {
      await action();
    } catch (error) {
      handleError(error, message);
    } finally {
      setPendingIds((current) => current.filter((item) => item !== id));
    }
  }

  function updateTodo(id: string, message: string, changes: UpdateTodoRequest) {
    return runForTodo(id, message, async () => {
      const { todo } = await callApi<UpdateTodoResponse>(
        `/api/todos/${id}`,
        "PATCH",
        changes,
      );
      setTodos(
        (current) =>
          current?.map((item) => (item.id === todo.id ? todo : item)) ?? null,
      );
    });
  }

  function handleToggle({ id, isCompleted }: Todo) {
    return updateTodo(id, "TODO を更新できませんでした。", {
      isCompleted: !isCompleted,
    });
  }

  function handleDueDateChange({ id }: Todo, dueDate: string | null) {
    return updateTodo(id, "期日を保存できませんでした。", { dueDate });
  }

  function handleDelete({ id }: Todo) {
    return runForTodo(id, "TODO を削除できませんでした。", async () => {
      const deleted = await callApi<DeleteTodoResponse>(
        `/api/todos/${id}`,
        "DELETE",
      );
      setTodos(
        (current) => current?.filter((item) => item.id !== deleted.id) ?? null,
      );
    });
  }

  return (
    <div className="flex flex-1 flex-col bg-zinc-950 font-sans text-zinc-100 scheme-dark">
      <header className="flex items-center justify-between gap-4 border-b border-zinc-800 px-4 py-3 sm:px-6">
        <h1 className="shrink-0 text-lg font-semibold">My TODO App</h1>
        <div className="flex min-w-0 items-center gap-3">
          <span title={email} className="truncate text-sm text-zinc-400">
            {email}
          </span>
          <LogoutButton />
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-xl rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-xl sm:p-8">
          <form onSubmit={handleAdd} className="flex gap-2">
            <input
              type="text"
              aria-label="新しい TODO"
              placeholder="新しい TODO を入力"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-base text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
            />
            <button
              type="submit"
              disabled={todos === null || isAdding || !title.trim()}
              className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              追加
            </button>
          </form>

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-400">
              {error}
            </p>
          )}

          {todos === null && !error && (
            <p className="mt-6 text-center text-sm text-zinc-400">
              読み込み中…
            </p>
          )}

          {todos?.length === 0 && (
            <p className="mt-6 text-center text-sm text-zinc-400">
              TODO はまだありません。
            </p>
          )}

          {todos !== null && todos.length > 0 && (
            <>
              <label className="mt-6 flex items-center gap-2 text-sm text-zinc-400">
                並び替え
                <select
                  value={sortKey}
                  onChange={(e) => setSortKey(e.target.value as SortKey)}
                  className="rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                >
                  {sortOptions.map(({ key, label }) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <ul className="mt-3 divide-y divide-zinc-800">
                {sortTodos(todos, sortKey).map((todo) => {
                  const isPending = pendingIds.includes(todo.id);
                  return (
                    <li
                      key={todo.id}
                      className="flex flex-wrap items-center justify-end gap-3 py-3 sm:flex-nowrap"
                    >
                      <label className="flex min-w-0 basis-full cursor-pointer items-center gap-3 sm:flex-1">
                        <input
                          type="checkbox"
                          checked={todo.isCompleted}
                          disabled={isPending}
                          onChange={() => handleToggle(todo)}
                          className="size-5 shrink-0 accent-indigo-500"
                        />
                        <span
                          className={`min-w-0 wrap-anywhere ${
                            todo.isCompleted ? "text-zinc-500 line-through" : ""
                          }`}
                        >
                          {todo.title}
                        </span>
                      </label>
                      <DueDateInput
                        label={`「${todo.title}」の期日`}
                        dueDate={todo.dueDate}
                        disabled={isPending}
                        onSave={(dueDate) => handleDueDateChange(todo, dueDate)}
                      />
                      <button
                        type="button"
                        aria-label={`「${todo.title}」を削除`}
                        disabled={isPending}
                        onClick={() => handleDelete(todo)}
                        className="shrink-0 rounded-lg px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        削除
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
