import Card from "@/components/ui/Card";
import type { WeatherData } from "@/lib/weather";
import { getWeatherEmoji, getTempLabel } from "@/lib/weather";

const TEMP_LABEL_MAP = {
  cold: "寒冷",
  cool: "微凉",
  mild: "舒适",
  warm: "温暖",
  hot: "炎热",
};

export default function WeatherCard({ weather }: { weather: WeatherData }) {
  const label = getTempLabel(weather.tempAvg);

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-amber-900">明日天气</h2>
          <p className="text-sm text-amber-800/60 mt-0.5">
            {TEMP_LABEL_MAP[label]} · {weather.weatherDesc}
          </p>
        </div>
        <div className="text-right">
          <span className="text-4xl">{getWeatherEmoji(weather.weatherCode)}</span>
        </div>
      </div>

      <div className="flex items-end gap-2 mt-3">
        <span className="text-3xl font-bold text-amber-900">
          {weather.tempMax}°
        </span>
        <span className="text-lg text-amber-700 mb-0.5">
          / {weather.tempMin}°
        </span>
      </div>

      <div className="flex gap-1 mt-2 text-xs text-amber-800/60">
        <span>最高 {weather.tempMax}°C</span>
        <span>·</span>
        <span>最低 {weather.tempMin}°C</span>
        {weather.precipProb !== null && weather.precipProb > 0 && (
          <>
            <span>·</span>
            <span>降雨概率 {weather.precipProb}%</span>
          </>
        )}
      </div>
    </Card>
  );
}
