"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs=[
  { href: "/",label: "每日签",icon: "☼" },
  { href: "/wardrobe",label: "我的衣橱",icon: "♧" },
  { href: "/checkin",label: "好日子打卡",icon: "▦" },
];

export default function BottomNav() {
  const pathname=usePathname();
  if(pathname==="/auth") return null;
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/">
          <span className="brand-mark" aria-hidden="true">☼</span>
          <span>赛博黄历<small>把日子过得有声有色</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label="主导航">{tabs.map((tab) => {
          const active=tab.href==="/"? pathname==="/":pathname.startsWith(tab.href);
          return <Link key={tab.href} href={tab.href} aria-current={active? "page":undefined} className={active? "active":""}>
            <span aria-hidden="true">{tab.icon}</span>{tab.label}</Link>;
        })}</nav>
        <span className="header-note">平常日子 · 也有好兆头</span>
      </div>
    </header>
  );
}
