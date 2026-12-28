"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

function toMessage(code?: string) {
  switch (code) {
    case "invalid_credentials":
      return "メールアドレスまたはパスワードが違います。";
    case "email_not_confirmed":
      return "メールアドレスが未確認です。確認メールのリンクを押してください。";
    default:
      return "ログインできませんでした。時間をおいて、もう一度お試しください。";
  }
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const { error } = await createClient().auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(toMessage(error.code));
      setIsSubmitting(false);
      return;
    }

    router.replace("/");
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-950 px-4 py-12 font-sans text-zinc-100 scheme-dark">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
        <h1 className="mb-6 text-center text-2xl font-semibold">ログイン</h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            メールアドレス
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-base text-zinc-100 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
            パスワード
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-base text-zinc-100 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
            />
          </label>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "ログイン中…" : "ログイン"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          アカウントがない方は{" "}
          <Link href="/signup" className="text-indigo-400 hover:underline">
            新規登録
          </Link>
        </p>
      </div>
    </main>
  );
}
