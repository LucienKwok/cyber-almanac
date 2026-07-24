"use client";

import { createContext, useContext, useEffect, useState, useRef } from "react";
import type { SupabaseClient, User, Session } from "@supabase/supabase-js";

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  ready: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  session: null,
  loading: true,
  ready: false,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const supabaseRef = useRef<SupabaseClient | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      setReady(false);
      setLoading(false);
      return;
    }

    let cancelled = false;

    import("@supabase/ssr").then(({ createBrowserClient }) => {
      if (cancelled) return;
      const client = createBrowserClient(url, key);
      supabaseRef.current = client;

      client.auth.getSession().then(({ data }) => {
        if (cancelled) return;
        setSession(data.session);
        setUser(data.session?.user ?? null);
        setLoading(false);
        setReady(true);
      });

      const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
        if (cancelled) return;
        setSession(session);
        setUser(session?.user ?? null);
      });

      return () => {
        cancelled = true;
        listener.subscription.unsubscribe();
      };
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = async () => {
    await supabaseRef.current?.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, ready, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
