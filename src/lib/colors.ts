// 五行 → 颜色映射
const WUXING_COLORS: Record<string, string[]> = {
  "金": ["白", "金", "银"],
  "木": ["绿", "青"],
  "水": ["黑", "蓝", "灰"],
  "火": ["红", "紫", "粉"],
  "土": ["黄", "棕", "咖"],
};

// 五行相生: 木→火→土→金→水→木
const WUXING_SHENG: Record<string, string> = {
  "木": "火", "火": "土", "土": "金", "金": "水", "水": "木",
};

// 五行相克: 木→土→水→火→金→木
const WUXING_KE: Record<string, string> = {
  "木": "土", "土": "水", "水": "火", "火": "金", "金": "木",
};

// 被谁生（mother element）
const WUXING_BORN_BY: Record<string, string> = {
  "金": "土", "水": "金", "木": "水", "火": "木", "土": "火",
};

// 被谁克（controlling element）
const WUXING_KILLED_BY: Record<string, string> = {
  "金": "火", "木": "金", "水": "土", "火": "水", "土": "木",
};

// 日干 → 五行
const STEM_WUXING: Record<string, string> = {
  "甲": "木", "乙": "木", "丙": "火", "丁": "火",
  "戊": "土", "己": "土", "庚": "金", "辛": "金",
  "壬": "水", "癸": "水",
};

// 单一颜色 → Tailwind class
const SINGLE_COLOR_MAP: Record<string, { label: string; twBg: string; twText: string }> = {
  "红": { label: "红", twBg: "bg-red-500", twText: "text-red-600" },
  "白": { label: "白", twBg: "bg-white border border-gray-200", twText: "text-gray-500" },
  "黑": { label: "黑", twBg: "bg-gray-900", twText: "text-gray-900" },
  "黄": { label: "黄", twBg: "bg-yellow-400", twText: "text-yellow-600" },
  "金": { label: "金", twBg: "bg-yellow-500", twText: "text-yellow-600" },
  "银": { label: "银", twBg: "bg-gray-300", twText: "text-gray-500" },
  "蓝": { label: "蓝", twBg: "bg-blue-500", twText: "text-blue-600" },
  "绿": { label: "绿", twBg: "bg-green-500", twText: "text-green-600" },
  "青": { label: "青", twBg: "bg-teal-500", twText: "text-teal-600" },
  "紫": { label: "紫", twBg: "bg-purple-500", twText: "text-purple-600" },
  "粉": { label: "粉", twBg: "bg-pink-400", twText: "text-pink-500" },
  "灰": { label: "灰", twBg: "bg-gray-400", twText: "text-gray-500" },
  "棕": { label: "棕", twBg: "bg-amber-700", twText: "text-amber-800" },
  "咖": { label: "咖", twBg: "bg-stone-600", twText: "text-stone-700" },
};

export interface ColorSet {
  suitable: string[];    // 宜穿颜色
  unsuitable: string[];  // 不宜穿颜色
  primaryWuxing: string; // 主五行
}

/** 根据日干推算宜穿/不宜穿颜色 */
export function getColorSet(dayGanzhi: string): ColorSet {
  const stem = dayGanzhi.charAt(0);
  const dayWx = STEM_WUXING[stem] || "土";

  const motherWx = WUXING_BORN_BY[dayWx];   // 生我者
  const killerWx = WUXING_KILLED_BY[dayWx];  // 克我者

  const suitable = [
    ...(WUXING_COLORS[dayWx] || []),
    ...(WUXING_COLORS[motherWx] || []),
  ];

  const unsuitable = WUXING_COLORS[killerWx] || [];

  return {
    suitable: [...new Set(suitable)],
    unsuitable: [...new Set(unsuitable)],
    primaryWuxing: dayWx,
  };
}

export function getColorInfo(colorName: string) {
  for (const [key, value] of Object.entries(SINGLE_COLOR_MAP)) {
    if (colorName.includes(key)) return value;
  }
  return { label: colorName, twBg: "bg-amber-400", twText: "text-amber-700" };
}

export { STEM_WUXING, WUXING_COLORS };
