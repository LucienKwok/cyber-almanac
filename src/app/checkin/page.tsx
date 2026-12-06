"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import Card from "@/components/ui/Card";
import WallpaperGen from "@/components/WallpaperGen";
import { createClient } from "@/lib/supabase";
import type { Checkin, UserReward } from "@/types";
import LocalCheckin from "@/components/LocalCheckin";

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDateStr(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function CheckinPage() {
  const { user, loading, ready } = useAuth();
  const [checkins, setCheckins] = useState<Checkin[]>([]);
  const [reward, setReward] = useState<UserReward | null>(null);
  const [checkedInToday, setCheckedInToday] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [blessing, setBlessing] = useState("吉人天相，万事如意");
  const [luckyColor, setLuckyColor] = useState("黄");
  const [streak, setStreak] = useState(0);
  const [showWallpaper, setShowWallpaper] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = useCallback(async () => {
    if (!user) return;
    const supabase = createClient();
    const today = getTodayStr();

    const [checkinsRes, rewardRes, almanacRes] = await Promise.all([
      supabase.from("checkins").select("*").eq("user_id", user.id).order("checkin_date", { ascending: false }),
      supabase.from("user_rewards").select("*").eq("user_id", user.id).single(),
      fetch("/api/almanac").then((r) => r.json()),
    ]);

    setCheckins((checkinsRes.data as Checkin[]) || []);
    setReward(rewardRes.data as UserReward | null);

    const todayCheckin = ((checkinsRes.data as Checkin[]) || []).find(
      (c) => c.checkin_date === today
    );
    setCheckedInToday(!!todayCheckin);

    if (almanacRes.success) {
      const d = almanacRes.data;
      const { getBlessing } = await import("@/lib/content-templates");
      setBlessing(getBlessing(d.zhixing, d.dayGodLuck));
      setLuckyColor(d.luckyColor);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchData();
  }, [user, fetchData]);

  useEffect(() => {
    if (reward) {
      setStreak(reward.current_streak || 0);
      if (reward.current_streak >= 7) setShowWallpaper(true);
    }
  }, [reward]);

  const handleCheckin = async () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);

    const supabase = createClient();
    const today = getTodayStr();

    // Upload photo
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `${user.id}/${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from("checkin-photos")
      .upload(filePath, file);

    let photoUrl = "";
    if (!uploadErr) {
      const { data: urlData } = await supabase.storage
        .from("checkin-photos")
        .createSignedUrl(filePath, 31536000);
      photoUrl = urlData?.signedUrl || "";
    }

    // Insert checkin
    await supabase.from("checkins").insert({
      user_id: user.id,
      checkin_date: today,
      photo_url: photoUrl || undefined,
    });

    // Update streak
    const lastDate = reward?.last_checkin ? new Date(reward.last_checkin + "T00:00:00") : null;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getDateStr(yesterday);

    let newStreak = 1;
    if (lastDate) {
      const lastStr = getDateStr(lastDate);
      if (lastStr === yesterdayStr) {
        newStreak = (reward?.current_streak || 0) + 1;
      } else if (lastStr === today) {
        newStreak = reward?.current_streak || 0;
      }
    }

    const longestStreak = Math.max(newStreak, reward?.longest_streak || 0);

    await supabase.from("user_rewards").upsert({
      user_id: user.id,
      current_streak: newStreak,
      longest_streak: longestStreak,
      last_checkin: today,
      updated_at: new Date().toISOString(),
    });

    setUploading(false);
    if (newStreak >= 7) setShowWallpaper(true);
    await fetchData();

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Build 7-day calendar
  const today = new Date();
  const days: { date: Date; dateStr: string; checked: boolean; isToday: boolean }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = getDateStr(d);
    const todayStr = getTodayStr();
    days.push({
      date: d,
      dateStr,
      checked: checkins.some((c) => c.checkin_date === dateStr),
      isToday: dateStr === todayStr,
    });
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-8 w-32 bg-amber-200 rounded animate-pulse" />
        <Card><div className="h-32 bg-amber-100 rounded animate-pulse" /></Card>
      </div>
    );
  }

  if (!ready) {
    return <LocalCheckin />;
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-bold text-amber-900">运势打卡</h1>
        <Card className="flex flex-col items-center justify-center py-16 gap-3">
          <span className="text-4xl">🔧</span>
          <p className="text-amber-700">认证服务未配置</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold text-amber-900">运势打卡</h1>
      {user && <p className="text-xs text-amber-800/60 -mt-2">{user.email}</p>}

      {/* Streak counter */}
      <Card className="text-center">
        <p className="text-sm text-amber-800/60">当前连续打卡</p>
        <p className="text-5xl font-bold text-amber-900 mt-1">{streak}</p>
        <p className="text-base text-amber-800 mt-0.5">天</p>
        {reward && (
          <p className="text-xs text-amber-800/40 mt-1">
            最长连续：{Math.max(streak, reward.longest_streak || 0)} 天
          </p>
        )}
      </Card>

      {/* 7-day calendar */}
      <Card>
        <h2 className="text-lg font-semibold text-amber-900 mb-3">本周打卡</h2>
        <div className="flex gap-2">
          {days.map((d) => (
            <div key={d.dateStr} className="flex-1 text-center">
              <p className="text-xs text-amber-800/60 mb-1">
                {d.date.getMonth() + 1}/{d.date.getDate()}
              </p>
              <div
                className={`w-full aspect-square rounded-xl flex items-center justify-center text-lg transition-all ${
                  d.checked
                    ? "bg-green-100 text-green-500 shadow-sm"
                    : d.isToday
                    ? "bg-amber-100 text-amber-400 border-2 border-amber-400"
                    : "bg-amber-50 text-amber-300"
                }`}
              >
                {d.checked ? "✓" : ""}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Check-in button */}
      <Card className="text-center">
        {checkedInToday ? (
          <div className="py-4">
            <span className="text-5xl">✅</span>
            <p className="text-amber-700 mt-3 font-medium">今日已打卡</p>
            <p className="text-sm text-amber-800/60 mt-1">
              明天继续，坚持 {7 - (streak % 7) || 7} 天解锁专属壁纸！
            </p>
          </div>
        ) : (
          <div className="py-4">
            <button
              onClick={handleCheckin}
              disabled={uploading}
              className="w-28 h-28 rounded-full bg-amber-600 text-white text-lg font-bold shadow-lg hover:bg-amber-700 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center mx-auto"
            >
              {uploading ? (
                <span className="text-sm">上传中...</span>
              ) : (
                <span className="text-4xl">📸</span>
              )}
            </button>
            <p className="text-amber-700 mt-3">
              {uploading ? "正在上传打卡照片..." : "点击拍一张今日穿搭照"}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelected}
              className="hidden"
            />
          </div>
        )}
      </Card>

      {/* Progress */}
      <Card>
        <h2 className="text-lg font-semibold text-amber-900 mb-3">
          解锁进度 {streak < 7 ? `${streak}/7` : "已完成"}
        </h2>
        <div className="w-full h-3 bg-amber-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-700"
            style={{ width: `${Math.min((streak / 7) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-amber-800/60 mt-2">
          {streak >= 7
            ? "恭喜！已解锁专属幸运壁纸 🎉"
            : `再打卡 ${7 - streak} 天即可解锁专属壁纸`}
        </p>
      </Card>

      {/* Wallpaper */}
      {showWallpaper && (
        <Card>
          <h2 className="text-lg font-semibold text-amber-900 mb-3">专属幸运皮肤</h2>
          <WallpaperGen
            luckyColor={luckyColor}
            streak={streak}
            blessing={blessing}
            userName={user?.email?.split("@")[0] || "你"}
          />
        </Card>
      )}

      {/* Recent checkins */}
      {checkins.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-amber-900 mb-3">打卡记录</h2>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {checkins.slice(0, 10).map((c) => (
              <div key={c.id} className="flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden bg-amber-100">
                {c.photo_url ? (
                  <img src={c.photo_url} alt="打卡" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-amber-300 text-xs">
                    {c.checkin_date.slice(5)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
