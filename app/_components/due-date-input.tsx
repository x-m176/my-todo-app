"use client";

import { useEffect, useRef, useState } from "react";

const SAVE_DELAY_MS = 800;

type Props = {
  label: string;
  dueDate: string | null;
  disabled: boolean;
  onSave: (dueDate: string | null) => Promise<void>;
};

export function DueDateInput({ label, dueDate, disabled, onSave }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | undefined>(undefined);
  // 入力中の値。null のときは保存済みの期日を表示する
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  async function save() {
    window.clearTimeout(timerRef.current);
    const input = inputRef.current;
    // 入力途中の日付と範囲外の日付は保存しない
    if (!input || input.disabled || !input.validity.valid) return;

    const next = input.value || null;
    if (next !== dueDate) await onSave(next);
    setDraft(null);
  }

  function handleChange(value: string) {
    setDraft(value);
    // 打っている途中の日付を保存しないよう、入力が止まるのを待つ
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(save, SAVE_DELAY_MS);
  }

  function handleBlur() {
    const input = inputRef.current;
    // 別のウィンドウに切り替えただけのときは、入力途中の日付を残す
    if (document.activeElement === input) return;
    if (input && !input.validity.valid) {
      window.clearTimeout(timerRef.current);
      input.value = dueDate ?? "";
      setDraft(null);
      return;
    }
    void save();
  }

  return (
    <input
      ref={inputRef}
      type="date"
      aria-label={label}
      min="2000-01-01"
      max="9999-12-31"
      value={draft ?? dueDate ?? ""}
      disabled={disabled}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={handleBlur}
      className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
    />
  );
}
