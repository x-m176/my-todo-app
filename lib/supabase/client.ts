import { createBrowserClient } from "@supabase/ssr";

// 画面（クライアント）側用。ブラウザでは何度呼んでも同じ接続が返る
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
