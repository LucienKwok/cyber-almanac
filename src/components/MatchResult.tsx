"use client";

import type { WardrobeItem } from "@/types";

interface MatchResultProps {
  open: boolean;
  onClose: () => void;
  matches: WardrobeItem[];
  luckyColor: string;
}

export default function MatchResult({ open, onClose, matches, luckyColor }: MatchResultProps) {
  if (!open) return null;

  const categories = ["上衣", "外套", "裤子", "裙子", "连衣裙", "鞋子", "配饰"];
  const grouped: Record<string, WardrobeItem[]> = {};
  matches.forEach((item) => {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <div
        className="bg-warm rounded-3xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-amber-900">穿搭匹配结果</h2>
          <button onClick={onClose} className="text-amber-600 text-sm">关闭</button>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-10">
            <span className="text-4xl">🔍</span>
            <p className="text-amber-700 mt-3">衣橱里还没有「{luckyColor}」色的衣服</p>
            <p className="text-sm text-amber-800/60 mt-1">
              建议添加一件{luckyColor}色衣服，提升运势！
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-amber-800/60 mb-4">
              明日幸运色「{luckyColor}」匹配到 {matches.length} 件衣服
            </p>
            {categories.map((cat) => {
              const items = grouped[cat];
              if (!items || items.length === 0) return null;
              return (
                <div key={cat} className="mb-4">
                  <h3 className="text-sm font-medium text-amber-800 mb-2">{cat}</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {items.map((item) => (
                      <div key={item.id} className="rounded-xl overflow-hidden bg-amber-50">
                        <img
                          src={item.image_url}
                          alt={item.category}
                          className="w-full h-24 object-cover"
                        />
                        <div className="p-1.5 text-center text-xs text-amber-700">{item.color}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
