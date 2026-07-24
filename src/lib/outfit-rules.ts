import type { TempLabel } from "./weather";

interface ClothingItem {
  category: string;
  pieces: string[];
}

const TEMP_CLOTHING: Record<TempLabel, ClothingItem[]> = {
  cold: [
    { category: "上装", pieces: ["毛衣", "加绒打底衫", "保暖内衣"] },
    { category: "下装", pieces: ["厚裤", "加绒牛仔裤"] },
    { category: "外套", pieces: ["羽绒服", "厚大衣", "棉服"] },
    { category: "鞋履", pieces: ["雪地靴", "加绒短靴"] },
  ],
  cool: [
    { category: "上装", pieces: ["卫衣", "薄毛衣", "长袖衬衫"] },
    { category: "下装", pieces: ["长裤", "牛仔裤", "长裙"] },
    { category: "外套", pieces: ["风衣", "夹克", "毛呢外套"] },
    { category: "鞋履", pieces: ["短靴", "运动鞋"] },
  ],
  mild: [
    { category: "上装", pieces: ["长袖T恤", "衬衫", "薄款针织"] },
    { category: "下装", pieces: ["长裤", "长裙", "九分裤"] },
    { category: "外套", pieces: ["薄开衫", "牛仔外套", "西装外套"] },
    { category: "鞋履", pieces: ["帆布鞋", "乐福鞋"] },
  ],
  warm: [
    { category: "上装", pieces: ["T恤", "短袖衬衫", "吊带+薄外搭"] },
    { category: "下装", pieces: ["短裤", "短裙", "薄款阔腿裤"] },
    { category: "外套", pieces: ["防晒衫", "薄纱外搭"] },
    { category: "鞋履", pieces: ["凉鞋", "小白鞋"] },
  ],
  hot: [
    { category: "上装", pieces: ["背心", "吊带", "薄T恤"] },
    { category: "下装", pieces: ["短裤", "短裙", "连衣裙"] },
    { category: "外套", pieces: ["防晒冰袖（无需外套）"] },
    { category: "鞋履", pieces: ["凉鞋", "拖鞋"] },
  ],
};

interface OutfitSuggestion {
  category: string;
  colorPrefix: string;
  items: string[];
}

export function getOutfitSuggestions(tempLabel: TempLabel, luckyColor: string): OutfitSuggestion[] {
  const base = TEMP_CLOTHING[tempLabel] ?? TEMP_CLOTHING.mild;

  return base.map((group) => ({
    category: group.category,
    colorPrefix: luckyColor,
    items: group.pieces.map((p) => `${luckyColor}${p}`),
  }));
}

export function getWeatherTips(weatherCode: number, tempAvg: number): string[] {
  const tips: string[] = [];

  if (weatherCode >= 51 && weatherCode <= 82) {
    tips.push("明天有雨，建议携带雨具，选择防水或速干面料");
  }
  if (weatherCode >= 71 && weatherCode <= 77) {
    tips.push("有降雪，注意保暖防滑，穿防滑鞋");
  }
  if (weatherCode === 0 && tempAvg > 25) {
    tips.push("晴天紫外线较强，建议做好防晒");
  }
  if (weatherCode >= 95) {
    tips.push("有雷暴天气，尽量避免户外活动");
  }

  if (tempAvg < 5) {
    tips.unshift("天气严寒，注意保暖，戴好围巾手套");
  }
  if (tempAvg > 35) {
    tips.unshift("高温预警！注意防暑，多喝水，避免暴晒");
  }

  return tips;
}
