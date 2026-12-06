export interface WeatherData {
  date: string;
  tempMax: number;
  tempMin: number;
  tempAvg: number;
  weatherCode: number;
  weatherDesc: string;
  precipProb: number | null;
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

export async function fetchWeather(lat: number, lon: number, date?: string): Promise<WeatherData> {
  const days = date ? `start_date=${date}&end_date=${date}` : "forecast_days=2";
  const endpoint = typeof window !== "undefined" && window.location.protocol === "file:"
    ? "https://api.open-meteo.com/v1/forecast" : "/api/weather";
  const url = `${endpoint}?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&timezone=Asia%2FShanghai&${days}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  let res: Response;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw new Error("天气请求超时，请检查网络后重试。");
    throw new Error("无法连接天气服务，请检查网络或浏览器是否限制了本地网页联网。");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    if (res.status === 400) throw new Error("所选日期没有可用的天气预报，请选择临近日期。");
    if (res.status === 429) throw new Error("天气服务请求过多，请稍后重试。");
    throw new Error(`天气服务暂时不可用（${res.status}），请稍后重试。`);
  }

  const json = await res.json();
  const daily = json.daily;
  if (!daily || !Array.isArray(daily.time)) throw new Error("天气服务返回的数据不完整，请稍后重试。");

  const tomorrowIndex = date ? daily.time.indexOf(date) : daily.time.length > 1 ? 1 : 0;
  if (tomorrowIndex < 0) throw new Error("所选日期暂无天气预报");

  const tempMax = daily.temperature_2m_max[tomorrowIndex];
  const tempMin = daily.temperature_2m_min[tomorrowIndex];
  const code = daily.weather_code[tomorrowIndex];
  const precipProb = daily.precipitation_probability_max?.[tomorrowIndex] ?? null;
  if (typeof tempMax !== "number" || typeof tempMin !== "number" || typeof code !== "number") throw new Error("所选日期的天气数据不完整，请稍后重试。");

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
