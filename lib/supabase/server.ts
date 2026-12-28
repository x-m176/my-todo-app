import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// サーバー側（Route Handler）用。リクエストごとに新しく作る
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        },
      },
    },
  );
}

// ログイン中のユーザーの ID を返す。未ログインなら null
export async function getUserId() {
  const supabase = await createClient();
  // Cookie は偽造できるため、getSession ではなく署名を検証する getClaims を使う
  const { data } = await supabase.auth.getClaims();
  return data?.claims.sub ?? null;
}
