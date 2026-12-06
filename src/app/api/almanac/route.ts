import { NextResponse } from "next/server";
import { parseDate } from "@/lib/daily-guide";

const API_ID = process.env.APIHZ_ID || "88888888";
const API_KEY = process.env.APIHZ_KEY || "88888888";
const BASE_URL = "https://cn.apihz.cn/api/time/getzdday.php";

function getTomorrowDate() {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");
    if (dateStr && !parseDate(dateStr)) {
      return NextResponse.json({ success: false, error: "日期格式无效" }, { status: 400 });
    }
    let year: number, month: number, day: number;

    if (dateStr) {
      const [y, m, d] = dateStr.split("-").map(Number);
      year = y;
      month = m;
      day = d;
    } else {
      const tomorrow = getTomorrowDate();
      year = tomorrow.year;
      month = tomorrow.month;
      day = tomorrow.day;
    }

    const url = `${BASE_URL}?id=${API_ID}&key=${API_KEY}&nian=${year}&yue=${month}&ri=${day}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });

    if (!res.ok) throw new Error(`API responded with ${res.status}`);

    const raw = await res.json();

    if (raw.code !== 200) {
      throw new Error(raw.msg || "黄历API返回异常");
    }

    const dayGanzhi = raw.ganzhiri || "";
    const dayStem = dayGanzhi.charAt(0);

    const stemColorMap: Record<string, string> = {
      "甲": "绿", "乙": "青",
      "丙": "红", "丁": "紫",
      "戊": "黄", "己": "棕",
      "庚": "白", "辛": "金",
      "壬": "黑", "癸": "蓝",
    };

    const data = {
      solarDate: `${raw.ynian}-${String(raw.yyue).padStart(2, "0")}-${String(raw.yri).padStart(2, "0")}`,
      solarDay: Number(raw.yri),
      solarMonth: Number(raw.yyue),
      weekday: raw.xingqi || "",
      lunarDate: `${raw.nyue || ""}${raw.nri || ""}`,
      lunarYear: raw.YEARGANZHI || "",
      yi: (raw.yi || "").split("|").filter(Boolean),
      ji: (raw.ji || "").split("|").filter(Boolean),
      dayGanzhi: raw.ganzhiri || "",
      dayStem,
      yearGanzhi: raw.YEARGANZHI || "",
      monthGanzhi: raw.ganzhiyue || "",
      dayWuxing: raw.riwuxing || "",
      nianWuxing: raw.nianwuxing || "",
      yueWuxing: raw.yuewuxing || "",
      luckyColor: stemColorMap[dayStem] || "黄",
      luckyDirection: raw.DAYPOSITIONCAI || "",
      shengxiao: raw.DAYSHENGXIAO || "",
      chong: raw.xiangchong || "",
      jieqi: raw.jieqi || "",
      jieqiDesc: raw.JIEQICN || "",
      pengzu: `${raw.PENGZUGAN || ""}，${raw.PENGZUZHI || ""}`,
      dayGod: raw.DAYTIANSHEN || "",
      dayGodType: raw.DAYTIANSHENTYPE || "",
      dayGodLuck: raw.DAYTIANSHENLUCK || "",
      zhixing: raw.ZHIXING || "",
      jishen: (raw.DAYJISHEN || "").split("|").filter(Boolean),
      xiongsha: (raw.DAYXIONGSHA || "").split("|").filter(Boolean),
      fu: raw.FU || "",
      xiu: raw.XIU || "",
      xiuLuck: raw.XIULUCK || "",
      xiuAnimal: raw.XIUANIMAL || "",
      dayNayin: raw.DAYNAYIN || "",
    };

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "黄历服务暂不可用";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
