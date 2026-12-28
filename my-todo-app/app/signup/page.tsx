"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

function toMessage(code?: string) {
  switch (code) {
    case "weak_password":
      return "パスワードが短すぎるか、推測されやすいものです。別のパスワードにしてください。";
    case "email_address_invalid":
      return "このメールアドレスは使えません。";
    case "user_already_exists":
    case "email_exists":
      return "このメールアドレスは登録済みです。";
    case "over_email_send_rate_limit":
      return "確認メールの送信数が上限に達しました。時間をおいて、もう一度お試しください。";
    default:
      return "登録できませんでした。時間をおいて、もう一度お試しください。";
  }
}

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const { error } = await createClient().auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });

    setIsSubmitting(false);
    if (error) {
      setError(toMessage(error.code));
    } else {
      setIsSent(true);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-950 px-4 py-12 font-sans text-zinc-100 scheme-dark">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
        <h1 className="mb-6 text-center text-2xl font-semibold">新規登録</h1>

        {isSent ? (
          <p role="status" className="text-sm leading-6 text-zinc-300">
            <span className="break-all">{email}</span>{" "}
            に確認メールを送りました。メール内のリンクを押すと、登録が完了します。
          </p>
        ) : (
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
                autoComplete="new-password"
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
              {isSubmitting ? "登録中…" : "登録する"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-zinc-400">
          アカウントをお持ちの方は{" "}
          <Link href="/login" className="text-indigo-400 hover:underline">
            ログイン
          </Link>
        </p>
      </div>
    </main>
  );
}
