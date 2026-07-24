import type { Metadata } from "next";
import "./globals.css";
import BottomNav from "@/components/ui/BottomNav";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "赛博黄历穿搭",
  description: "明日黄历 + 天气穿搭推荐",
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
          <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
            {children}
          </main>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
