"use client";

import { useMemo, useSyncExternalStore } from "react";
import { formatLocalDate, shiftDate } from "./daily-guide";

function subscribeDate(callback: () => void) {
  const timer = window.setInterval(callback, 30000);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", callback);
  };
}

export function useCurrentDate() {
  return useSyncExternalStore(subscribeDate, () => formatLocalDate(), () => "");
}

export interface LocalClothing {
  id: string;
  category: string;
  color: string;
  image: string;
}

export interface LocalCheckin {
  date: string;
  note: string;
  image?: string;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("almanac-data-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("almanac-data-change", callback);
  };
}

export function useLocalData<T>(key: string, fallback: T) {
  const stored = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key) ?? ""; } catch { return ""; }
  }, () => "");
  const value = useMemo(() => {
    try { return stored ? JSON.parse(stored) as T : fallback; } catch { return fallback; }
  }, [stored, fallback]);
  const save = (next: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event("almanac-data-change"));
      return true;
    } catch { return false; }
  };
  return [value, save] as const;
}

export function getStreak(records: LocalCheckin[], today = formatLocalDate()): number {
  const dates = new Set(records.map((record) => record.date));
  let cursor = dates.has(today) ? today : shiftDate(today, -1);
  let count = 0;
  while (dates.has(cursor)) {
    count += 1;
    cursor = shiftDate(cursor, -1);
  }
  return count;
}

export async function readPhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("请选择一张图片。");
  if (file.size > 12 * 1024 * 1024) throw new Error("请使用小于 12 MB 的图片。");
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const ratio = Math.min(1, 700 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * ratio));
    canvas.height = Math.max(1, Math.round(image.height * ratio));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("图片处理失败，请重新选择。");
    context.fillStyle = "#fff8e7";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.75);
  } finally { URL.revokeObjectURL(source); }
}
