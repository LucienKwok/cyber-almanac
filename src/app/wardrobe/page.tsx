"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/components/AuthProvider";
import Card from "@/components/ui/Card";
import AddItemModal from "@/components/AddItemModal";
import MatchResult from "@/components/MatchResult";
import type { WardrobeItem } from "@/types";
import { createClient } from "@/lib/supabase";
import { getColorInfo, getColorSet } from "@/lib/colors";
import LocalWardrobe from "@/components/LocalWardrobe";

export default function WardrobePage() {
  const { user, signOut, loading, ready } = useAuth();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [fetching, setFetching] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showMatch, setShowMatch] = useState(false);
  const [suitableColors, setSuitableColors] = useState<string[]>([]);
  const [luckyColorLabel, setLuckyColorLabel] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    if (!user) return;
    const supabase = createClient();
    const { data } = await supabase
      .from("wardrobe_items")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setItems((data as WardrobeItem[]) || []);
    setFetching(false);
  }, [user]);

  useEffect(() => {
    if (user) fetchItems();
    else if (!loading) setFetching(false);
  }, [user, loading, fetchItems]);

  const handleAdd = async ({ file, category, color }: { file: File; category: string; color: string }) => {
    if (!user) return;
    const supabase = createClient();

    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `${user.id}/${Date.now()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("wardrobe-images")
      .upload(filePath, file);

    if (uploadErr) {
      alert("上传失败: " + uploadErr.message);
      return;
    }

    const { data: urlData } = await supabase.storage
      .from("wardrobe-images")
      .createSignedUrl(filePath, 31536000); // 1 year expiry

    if (!urlData?.signedUrl) {
      alert("获取图片链接失败");
      return;
    }

    const { error: insertErr } = await supabase
      .from("wardrobe_items")
      .insert({
        user_id: user.id,
        image_url: urlData.signedUrl,
        category,
        color,
      });

    if (insertErr) {
      alert("保存失败: " + insertErr.message);
      return;
    }

    await fetchItems();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定删除这件衣服？")) return;
    setDeleting(id);
    const supabase = createClient();
    await supabase.from("wardrobe_items").delete().eq("id", id);
    setDeleting(null);
    await fetchItems();
  };

  const handleMatch = async () => {
    const res = await fetch("/api/almanac");
    const json = await res.json();
    if (json.success) {
      const cs = getColorSet(json.data.dayGanzhi);
      setSuitableColors(cs.suitable);
      setLuckyColorLabel(cs.suitable.join("、"));
      setShowMatch(true);
    }
  };

  const matchedItems = items.filter((item) =>
    suitableColors.some((c) => item.color.includes(c) || c.includes(item.color))
  );

  // --- Loading ---
  if (loading || fetching) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-8 w-48 bg-amber-200 rounded animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-amber-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // --- No Supabase ---
  if (!ready) {
    return <LocalWardrobe />;
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-amber-900">我的电子衣橱</h1>
        <Card className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="text-4xl">🔧</span>
          <p className="text-amber-700">认证服务未配置</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">我的电子衣橱</h1>
          {user && <p className="text-xs text-amber-800/60">{user.email}</p>}
        </div>
        <div className="flex gap-2">
          <button onClick={signOut} className="text-xs text-amber-600 underline">
            退出
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => setShowAdd(true)}
          className="flex-1 rounded-full bg-amber-600 text-white font-medium py-3 hover:bg-amber-700 transition-colors text-sm"
        >
          + 添加衣服
        </button>
        <button
          onClick={handleMatch}
          disabled={items.length === 0}
          className="flex-1 rounded-full border border-amber-400 text-amber-700 font-medium py-3 hover:bg-amber-100 transition-colors text-sm disabled:opacity-40"
        >
          一键匹配穿搭
        </button>
      </div>

      {/* Wardrobe Grid */}
      {items.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="text-4xl">👗</span>
          <p className="text-amber-700">衣橱还是空的</p>
          <p className="text-sm text-amber-800/60">点击「添加衣服」上传你的第一件衣服</p>
        </Card>
      ) : (
        <div>
          <p className="text-xs text-amber-800/60 mb-3">共 {items.length} 件</p>
          <div className="grid grid-cols-2 gap-3">
            {items.map((item) => (
              <div key={item.id} className="rounded-xl overflow-hidden bg-warm shadow-sm group">
                <div className="relative aspect-square bg-amber-100">
                  <img
                    src={item.image_url}
                    alt={item.category}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deleting === item.id}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/40 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
                <div className="p-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-amber-900">{item.category}</span>
                    <ColorDot color={item.color} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      <AddItemModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={handleAdd} />
      <MatchResult
        open={showMatch}
        onClose={() => setShowMatch(false)}
        matches={matchedItems}
        luckyColor={luckyColorLabel}
      />
    </div>
  );
}

function ColorDot({ color }: { color: string }) {
  const info = getColorInfo(color);
  return (
    <span className="flex items-center gap-1 text-xs text-amber-700">
      <span className={`w-3 h-3 rounded-full ${info.twBg}`} />
      {info.label}
    </span>
  );
}
