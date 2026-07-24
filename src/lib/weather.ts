export interface WeatherData {
  date: string;
  tempMax: number;
  tempMin: number;
  tempAvg: number;
  weatherCode: number;
  weatherDesc: string;
  precipProb: number;
  city?: string;
}

const WMO_DESC: Record<number, string> = {
  0: "晴天", 1: "晴间多云", 2: "多云", 3: "阴天",
  45: "雾", 48: "雾凇",
  51: "小毛毛雨", 53: "毛毛雨", 55: "大毛毛雨",
  61: "小雨", 63: "中雨", 65: "大雨",
  71: "小雪", 73: "中雪", 75: "大雪",
  80: "阵雨", 81: "中等阵雨", 82: "强阵雨",
  95: "雷暴", 96: "雷暴+冰雹", 99: "强雷暴+冰雹",
};

export function getWeatherDesc(code: number): string {
  return WMO_DESC[code] ?? "多云";
}

export function getWeatherEmoji(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 65) return "🌧️";
  if (code <= 77) return "🌨️";
  if (code <= 82) return "🌧️";
  return "⛈️";
}

export type TempLabel = "cold" | "cool" | "mild" | "warm" | "hot";

export function getTempLabel(avgTemp: number): TempLabel {
  if (avgTemp < 10) return "cold";
  if (avgTemp < 18) return "cool";
  if (avgTemp < 26) return "mild";
  if (avgTemp < 32) return "warm";
  return "hot";
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&timezone=Asia%2FShanghai&forecast_days=2`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("天气数据获取失败");

  const json = await res.json();
  const daily = json.daily;

  const tomorrowIndex = daily.time.length > 1 ? 1 : 0;

  const tempMax = daily.temperature_2m_max[tomorrowIndex];
  const tempMin = daily.temperature_2m_min[tomorrowIndex];
  const code = daily.weather_code[tomorrowIndex];
  const precipProb = daily.precipitation_probability_max?.[tomorrowIndex] ?? 0;

  return {
    date: daily.time[tomorrowIndex],
    tempMax,
    tempMin,
    tempAvg: Math.round((tempMax + tempMin) / 2),
    weatherCode: code,
    weatherDesc: getWeatherDesc(code),
    precipProb,
  };
}
