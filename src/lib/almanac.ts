// 黄历数据处理
export interface AlmanacData {
  solarDate: string;
  lunarDate: string;
  lunarYear: string;
  yi: string[];
  ji: string[];
  wuxing: string;
  luckyColor: string;
}

export async function fetchAlmanac(date?: string): Promise<AlmanacData> {
  const params = date ? `?date=${date}` : "";
  const res = await fetch(`/api/almanac${params}`);
  if (!res.ok) throw new Error("黄历数据获取失败");
  const json = await res.json();
  return json.data;
}
