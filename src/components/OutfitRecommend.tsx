import Card from "@/components/ui/Card";
import type { WeatherData } from "@/lib/weather";
import { getTempLabel } from "@/lib/weather";
import { getOutfitSuggestions, getWeatherTips } from "@/lib/outfit-rules";

interface OutfitRecommendProps {
  luckyColor: string;
  weather: WeatherData;
}

export default function OutfitRecommend({ luckyColor, weather }: OutfitRecommendProps) {
  const label = getTempLabel(weather.tempAvg);
  const suggestions = getOutfitSuggestions(label, luckyColor);
  const tips = getWeatherTips(weather.weatherCode, weather.tempAvg);

  return (
    <div className="flex flex-col gap-4">
      {/* 天气提示 */}
      {tips.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-amber-900 mb-2">天气提醒</h2>
          <ul className="flex flex-col gap-1.5">
            {tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                <span className="text-amber-500 mt-0.5">⚠</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* 穿搭推荐 */}
      <Card>
        <h2 className="text-lg font-semibold text-amber-900 mb-4">
          今日穿搭推荐
        </h2>

        <div className="flex flex-col gap-3">
          {suggestions.map((group) => (
            <div key={group.category}>
              <h3 className="text-sm font-medium text-amber-800 mb-1.5">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="inline-block px-3 py-1.5 bg-amber-100 text-amber-800 rounded-full text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 pt-3 border-t border-amber-100 text-xs text-amber-800/50">
          推荐依据：明日幸运色「{luckyColor}」+ 平均温度 {weather.tempAvg}°C + {weather.weatherDesc}
        </p>
      </Card>
    </div>
  );
}
