import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase 未配置。请复制 .env.local.example 为 .env.local 并填入你的 Supabase 项目信息。"
    );
  }

  return createBrowserClient(url, key);
}
