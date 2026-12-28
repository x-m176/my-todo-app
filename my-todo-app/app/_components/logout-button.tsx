"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);

  async function handleClick() {
    setHasError(false);
    setIsSubmitting(true);

    const { error } = await createClient().auth.signOut();
    if (error) {
      setHasError(true);
      setIsSubmitting(false);
      return;
    }

    router.replace("/login");
    // ブラウザに残った / の表示を捨てる
    router.refresh();
  }

  return (
    <div className="shrink-0">
      <button
        type="button"
        onClick={handleClick}
        disabled={isSubmitting}
        className="rounded-lg border border-zinc-700 px-3 py-2 text-sm transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        ログアウト
      </button>
      {hasError && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          ログアウトできませんでした。
        </p>
      )}
    </div>
  );
}
