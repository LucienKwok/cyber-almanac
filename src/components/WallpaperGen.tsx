"use client";

import { useRef, useEffect, useCallback } from "react";
import { getColorInfo } from "@/lib/colors";

interface WallpaperGenProps {
  luckyColor: string;
  streak: number;
  blessing: string;
  userName: string;
}

export default function WallpaperGen({ luckyColor, streak, blessing, userName }: WallpaperGenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 390;
    const h = 844;
    canvas.width = w;
    canvas.height = h;

    const colorInfo = getColorInfo(luckyColor);

    // Gradient background based on lucky color
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#FFF8E7");
    grad.addColorStop(0.5, "#FEF3C7");
    grad.addColorStop(1, "#FDE68A");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Decorative circles
    ctx.fillStyle = "rgba(245, 158, 11, 0.08)";
    ctx.beginPath();
    ctx.arc(w - 60, 120, 180, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(60, h - 200, 140, 0, Math.PI * 2);
    ctx.fill();

    // Title
    ctx.fillStyle = "#78350F";
    ctx.font = "bold 28px 'PingFang SC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("赛博黄历穿搭", w / 2, 80);

    // Streak badge
    ctx.fillStyle = "#D97706";
    ctx.font = "bold 48px 'Georgia', serif";
    ctx.fillText(`${streak}`, w / 2, 200);

    ctx.fillStyle = "#78350F";
    ctx.font = "16px 'PingFang SC', sans-serif";
    ctx.fillText("连续打卡天数", w / 2, 230);

    // Lucky color indicator
    ctx.fillStyle = "#FFFBEB";
    ctx.beginPath();
    ctx.arc(w / 2, 330, 55, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FCD34D";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#78350F";
    ctx.font = "bold 18px 'PingFang SC', sans-serif";
    ctx.fillText("幸运色", w / 2, 325);
    ctx.font = "bold 22px 'PingFang SC', sans-serif";
    ctx.fillText(luckyColor, w / 2, 355);

    // Blessing
    ctx.fillStyle = "#92400E";
    ctx.font = "italic 18px 'PingFang SC', serif";
    ctx.fillText(`「${blessing}」`, w / 2, 430);

    // Username
    ctx.fillStyle = "#92400E80";
    ctx.font = "14px 'PingFang SC', sans-serif";
    ctx.fillText(`专属壁纸 · ${userName}`, w / 2, 480);

    // Decorative bottom line
    ctx.strokeStyle = "#FDE68A";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 520);
    ctx.lineTo(w - 60, 520);
    ctx.stroke();

    // Footer
    ctx.fillStyle = "#78350F40";
    ctx.font = "12px 'PingFang SC', sans-serif";
    ctx.fillText("以上言论仅供娱乐，坚信科学，切勿当真", w / 2, h - 40);
  }, [luckyColor, streak, blessing, userName]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `lucky-wallpaper-${streak}days.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas ref={canvasRef} className="w-full max-w-sm rounded-2xl shadow-lg" />
      <button
        onClick={handleDownload}
        className="rounded-full bg-amber-600 text-white font-medium px-6 py-2.5 hover:bg-amber-700 transition-colors text-sm"
      >
        下载壁纸
      </button>
    </div>
  );
}
