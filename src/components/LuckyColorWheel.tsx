import Card from "@/components/ui/Card";
import { getColorInfo } from "@/lib/colors";

interface LuckyColorWheelProps {
  color: string;
  dayGanzhi: string;
  dayWuxing: string;
}

export default function LuckyColorWheel({ color, dayGanzhi, dayWuxing }: LuckyColorWheelProps) {
  const colorInfo = getColorInfo(color);

  return (
    <Card className="flex flex-col items-center py-6">
      <p className="text-sm text-amber-800/60 mb-3">
        明日干支 {dayGanzhi} · {dayWuxing}
      </p>
      <div
        className={`w-24 h-24 rounded-full shadow-lg ${colorInfo.twBg} ring-4 ring-amber-200/50 transition-all duration-1000 animate-pulse`}
      />
      <p className="text-lg font-bold text-amber-900 mt-3">今日幸运色</p>
      <p className={`text-2xl font-bold mt-1 ${colorInfo.twText}`}>
        {colorInfo.label}
      </p>
    </Card>
  );
}
