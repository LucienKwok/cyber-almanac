"use client";

import { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import WeatherCard from "@/components/WeatherCard";
import OutfitRecommend from "@/components/OutfitRecommend";
import YiJiList from "@/components/YiJiList";
import AlmanacCard from "@/components/AlmanacCard";
import { getColorSet, getColorInfo } from "@/lib/colors";
import {
  getConstellationTip, getZodiacTips, getTimeGuide,
  getWuxingTips, getBlessing, getCoreTips,
} from "@/lib/content-templates";
import type { WeatherData } from "@/lib/weather";
import { fetchWeather } from "@/lib/weather";

interface AlmanacData {
  solarDate: string; solarDay: number; solarMonth: number;
  weekday: string; lunarDate: string; lunarYear: string;
  yi: string[]; ji: string[]; dayGanzhi: string; dayStem: string;
  dayWuxing: string; nianWuxing: string; yueWuxing: string;
  luckyColor: string; luckyDirection: string;
  shengxiao: string; chong: string; jieqi: string; jieqiDesc: string;
  pengzu: string; dayGod: string; dayGodType: string; dayGodLuck: string;
  zhixing: string; jishen: string[]; xiongsha: string[];
  fu: string; xiu: string; xiuLuck: string; xiuAnimal: string;
  dayNayin: string; yearGanzhi: string; monthGanzhi: string;
}

type LoadState = "loading" | "ready" | "error";

export default function HomePage() {
  const [almanac, setAlmanac] = useState<AlmanacData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [state, setState] = useState<LoadState>("loading");
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });

  const changeDate = (days: number) => {
    const d = new Date(date + "T00:00:00");
    d.setDate(d.getDate() + days);
    setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
  };

  useEffect(() => {
    setState("loading");
    Promise.all([
      fetch(`/api/almanac?date=${date}`).then((r) => r.json()),
      new Promise<WeatherData | null>((resolve) => {
        if (!navigator.geolocation) { resolve(null); return; }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            fetchWeather(pos.coords.latitude, pos.coords.longitude)
              .then(resolve).catch(() => resolve(null));
          },
          () => resolve(null),
          { timeout: 5000, maximumAge: 300000 }
        );
      }),
    ]).then(([almanacJson, weatherData]) => {
      if (almanacJson.success) setAlmanac(almanacJson.data);
      if (weatherData) setWeather(weatherData);
      setState(almanacJson.success ? "ready" : "error");
    });
  }, [date]);

  // Loading skeleton
  if (state === "loading") {
    return (
      <div className="flex flex-col gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Card key={i}>
            <div className="h-4 w-24 bg-amber-200 rounded animate-pulse mb-3" />
            <div className="h-16 bg-amber-100 rounded animate-pulse" />
          </Card>
        ))}
      </div>
    );
  }

  if (!almanac) {
    return (
      <div className="flex flex-col gap-4">
        <div className="text-center py-10">
          <span className="text-4xl">⚠️</span>
          <p className="text-amber-700 mt-3">黄历数据加载失败</p>
          <button onClick={() => window.location.reload()} className="mt-3 text-sm text-amber-600 underline">点击重试</button>
        </div>
      </div>
    );
  }

  const colorSet = getColorSet(almanac.dayGanzhi);
  const constTip = getConstellationTip(almanac.weekday);
  const zodiacData = getZodiacTips(almanac.chong, almanac.shengxiao);
  const timeGuides = getTimeGuide(almanac.zhixing);
  const wuxingTip = getWuxingTips(almanac.dayWuxing);
  const blessing = getBlessing(almanac.zhixing, almanac.dayGodLuck);
  const coreTip = getCoreTips(almanac.zhixing, almanac.dayGodType, almanac.dayGodLuck);

  const chongAnimal = zodiacData.chongAnimal || almanac.chong?.match(/冲(\S)/)?.[1] || "";
  const weekMap: Record<string, string> = { "一":"周一","二":"周二","三":"周三","四":"周四","五":"周五","六":"周六","日":"周日" };

  return (
    <div className="flex flex-col gap-4">
      {/* ===== Date Picker ===== */}
      <div className="flex items-center justify-center gap-3 py-1">
        <button onClick={() => changeDate(-1)} className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 flex items-center justify-center text-amber-700 text-lg transition-colors">◀</button>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="px-3 py-1.5 rounded-xl border border-amber-200 bg-white text-amber-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <button onClick={() => changeDate(1)} className="w-8 h-8 rounded-full bg-amber-100 hover:bg-amber-200 flex items-center justify-center text-amber-700 text-lg transition-colors">▶</button>
        <button onClick={() => {
          const d = new Date();
          d.setDate(d.getDate() + 1);
          setDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
        }} className="text-xs text-amber-600 underline ml-1">回到明天</button>
      </div>

      {/* ===== 1. Date Banner ===== */}
      <div className="text-center py-2">
        <p className="text-sm text-amber-800/60">
          {almanac.solarMonth}月{almanac.solarDay}日 {weekMap[almanac.weekday] || "周"+almanac.weekday} · {almanac.lunarYear}年 · {almanac.jieqi || ""}
        </p>
        <div className="flex items-baseline justify-center gap-2 mt-2">
          <span className="text-[5rem] font-extrabold text-red-500 leading-none"
            style={{ fontFamily: "Georgia, serif" }}>
            {almanac.solarDay}
          </span>
          <span className="text-amber-900 text-lg font-medium">{almanac.lunarDate}</span>
        </div>
      </div>

      {/* ===== 2. Daily Overview ===== */}
      <Card className="text-center">
        <div className="inline-flex items-center gap-2 mb-2">
          <span className={`px-3 py-0.5 rounded-full text-sm font-bold ${
            almanac.dayGodLuck === "吉" ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-600"
          }`}>
            {almanac.dayGodType} · {almanac.dayGodLuck}
          </span>
          <span className="text-sm text-amber-800/60">值日：{almanac.zhixing}日</span>
        </div>
        <h2 className="text-xl font-bold text-amber-900 mt-1">{coreTip.title}</h2>
        <p className="text-sm text-amber-700 mt-1 leading-relaxed">{coreTip.desc}</p>
        <p className="text-base font-medium text-amber-600 mt-3 italic">「{blessing}」</p>
        <div className="mt-3 flex justify-center gap-3 text-xs text-amber-800/60">
          <span>干支：{almanac.dayGanzhi}</span>
          <span>纳音：{almanac.dayNayin}</span>
          <span>值神：{almanac.dayGod}</span>
        </div>
      </Card>

      {/* ===== 3. Weather + Colors ===== */}
      {weather && <WeatherCard weather={weather} />}

      {/* Outfit Colors */}
      <Card>
        <h2 className="text-lg font-semibold text-amber-900 mb-3">穿搭配色建议</h2>

        {/* 宜穿 */}
        <div className="mb-4">
          <p className="text-sm font-medium text-green-700 mb-2">
            <span className="inline-block w-5 h-5 rounded-full bg-green-100 text-green-600 text-xs text-center leading-5 mr-1">宜</span>
            适宜颜色（{almanac.dayWuxing}日）
          </p>
          <div className="flex flex-wrap gap-2">
            {colorSet.suitable.map((c) => {
              const info = getColorInfo(c);
              return (
                <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 rounded-full text-sm">
                  <span className={`w-4 h-4 rounded-full ${info.twBg}`} />
                  <span className="text-green-800">{info.label}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* 不宜穿 */}
        {colorSet.unsuitable.length > 0 && (
          <div>
            <p className="text-sm font-medium text-red-700 mb-2">
              <span className="inline-block w-5 h-5 rounded-full bg-red-100 text-red-600 text-xs text-center leading-5 mr-1">忌</span>
              尽量避免
            </p>
            <div className="flex flex-wrap gap-2">
              {colorSet.unsuitable.map((c) => {
                const info = getColorInfo(c);
                return (
                  <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 rounded-full text-sm">
                    <span className={`w-4 h-4 rounded-full ${info.twBg}`} />
                    <span className="text-red-600">{info.label}</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        <p className="mt-3 pt-3 border-t border-amber-100 text-xs text-amber-800/40">
          五行依据：日干{almanac.dayStem}属{colorSet.primaryWuxing} · {almanac.dayWuxing}
        </p>
      </Card>

      {/* Outfit Recommendation */}
      {weather && (
        <OutfitRecommend luckyColor={colorSet.suitable[0]} weather={weather} />
      )}

      {/* ===== 4. Yi/Ji ===== */}
      <YiJiList yi={almanac.yi} ji={almanac.ji} />

      {/* ===== 5. Constellation + Zodiac ===== */}
      <Card>
        <h2 className="text-lg font-semibold text-amber-900 mb-3">星座 · 生肖提示</h2>

        {/* Constellation */}
        <div className="mb-3 pb-3 border-b border-amber-100">
          <p className="text-sm font-medium text-amber-800 mb-1">
            {constTip.sign}今日提醒
          </p>
          <p className="text-xs text-amber-700">{constTip.tip}</p>
        </div>

        {/* Zodiac */}
        <div>
          <p className="text-sm font-medium text-amber-800 mb-2">
            生肖运势参考
            {chongAnimal && <span className="text-red-500 text-xs ml-1">（今日冲{chongAnimal}）</span>}
          </p>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {zodiacData.all.slice(0, 12).map((z, i) => (
              <div key={i} className={`px-2 py-1 rounded-lg ${
                z.type === "warning" ? "bg-red-50 text-red-600" :
                z.type === "bad" ? "bg-amber-50 text-amber-700" :
                "bg-green-50/50 text-green-700"
              }`}>
                {z.text.length > 12 ? z.text.slice(0, 12) + "..." : z.text}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* ===== 6. Time Guide ===== */}
      <Card>
        <h2 className="text-lg font-semibold text-amber-900 mb-3">时段指引</h2>
        <div className="grid grid-cols-2 gap-2">
          {timeGuides.map((g) => (
            <div key={g.label} className="bg-amber-50 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-base">{g.emoji}</span>
                <span className="text-sm font-medium text-amber-900">{g.label}</span>
              </div>
              <p className="text-xs text-amber-600 font-medium">{g.time}</p>
              <p className="text-xs text-amber-700 mt-0.5">{g.tip}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* ===== 7. Wuxing Tips (五娃) ===== */}
      {wuxingTip && (
        <Card>
          <h2 className="text-lg font-semibold text-amber-900 mb-3">五行守护 · {wuxingTip.emoji} {wuxingTip.name}</h2>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center text-3xl">
              {wuxingTip.emoji}
            </div>
            <div>
              <p className="text-sm text-amber-800">
                今日守护：<span className="font-semibold text-amber-900">{wuxingTip.name}</span>
              </p>
              <p className="text-sm text-amber-700 mt-0.5">水晶建议：{wuxingTip.crystal}</p>
              <p className="text-xs text-amber-700 mt-0.5">健康提醒：{wuxingTip.note}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Almanac Details (compact) */}
      <AlmanacCard data={almanac} />

      {/* ===== 8. Disclaimer ===== */}
      <p className="text-center text-xs text-amber-800/30 py-6 leading-relaxed">
        以上言论仅供娱乐，如有雷同纯属巧合。
        <br />坚信科学，切勿当真。
      </p>
    </div>
  );
}
