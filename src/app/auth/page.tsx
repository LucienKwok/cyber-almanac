"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import Card from "@/components/ui/Card";
import type { SupabaseClient } from "@supabase/supabase-js";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { user, loading, ready } = useAuth();
  const supabaseRef = useRef<SupabaseClient | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    import("@supabase/ssr").then(({ createBrowserClient }) => {
      supabaseRef.current = createBrowserClient(url, key);
    });
  }, []);

  useEffect(() => {
    if (!loading && user) {
      router.push("/wardrobe");
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (password.length < 6) {
      setError("密码至少6位");
      setSubmitting(false);
      return;
    }

    const supabase = supabaseRef.current;
    if (!supabase) {
      setError("认证服务未配置");
      setSubmitting(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (!signInError) {
      router.push("/wardrobe");
      return;
    }

    const { error: signUpError } = await supabase.auth.signUp({ email, password });

    if (signUpError) {
      setError(signUpError.message);
    } else {
      router.push("/wardrobe");
    }

    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 pt-10">
        <Card>
          <div className="h-8 w-48 bg-amber-200 rounded mx-auto animate-pulse" />
          <div className="h-4 w-64 bg-amber-200 rounded mx-auto mt-4 animate-pulse" />
          <div className="h-12 bg-amber-100 rounded-xl mt-6 animate-pulse" />
          <div className="h-12 bg-amber-100 rounded-xl mt-3 animate-pulse" />
        </Card>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="flex flex-col gap-4 pt-10">
        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold text-amber-900">认证未配置</h1>
          <p className="text-sm text-amber-700 mt-2">
            请在 Supabase 创建项目后，将 API 信息填入 .env.local
          </p>
          <p className="text-xs text-amber-800/60 mt-1">
            参考 docs/09-supabase-setup.md
          </p>
        </div>
      </div>
    );
  }

  if (user) return null;

  return (
    <div className="flex flex-col gap-4 pt-10">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-amber-900">欢迎</h1>
        <p className="text-sm text-amber-700 mt-2">
          输入邮箱即可登录或注册
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">
              邮箱
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="w-full rounded-xl border border-amber-200 bg-white px-4 py-3 text-amber-900 placeholder:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-amber-800 mb-1">
              密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少6位"
              required
              minLength={6}
              className="w-full rounded-xl border border-amber-200 bg-white px-4 py-3 text-amber-900 placeholder:text-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-amber-600 text-white font-medium py-3 hover:bg-amber-700 transition-colors disabled:opacity-50"
          >
            {submitting ? "请稍候..." : "登录 / 注册"}
          </button>

          <p className="text-xs text-amber-800/40 text-center">
            首次输入邮箱和密码将自动注册账号
          </p>
        </form>
      </Card>
    </div>
  );
}
