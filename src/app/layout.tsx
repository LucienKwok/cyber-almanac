import type { Metadata } from "next";
import "./globals.css";
import BottomNav from "@/components/ui/BottomNav";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "赛博黄历 · 日子慢慢，好事发生",
  description: "每日生活日签、穿搭配色与日常记录。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col pb-16">
        <AuthProvider>
          <main className="app-main">
            {children}
          </main>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
