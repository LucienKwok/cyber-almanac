// 12星座当日提醒（循环模板）
const CONSTELLATION_TIPS: Record<string, string[]> = {
  "白羊座": ["注意丢三落四，出门前检查随身物品", "精力充沛但容易冲动，大事缓一缓再做决定", "适合运动，但要注意热身"],
  "金牛座": ["计划可能被打乱，留好备选方案", "财运平稳，不要冲动消费", "适合整理收纳，清理杂物间"],
  "双子座": ["社交运旺，适合约朋友聚会", "注意言辞，不要与人争执", "灵感多但容易分心，专注一件事"],
  "巨蟹座": ["情绪敏感，注意自我调节", "家人关系升温，适合家庭聚餐", "宜宅家，不宜远行"],
  "狮子座": ["自信满满但别太强势，给他人留面子", "适合公开表达，演讲/汇报效果不错", "注意防晒，避免户外暴晒"],
  "处女座": ["求完美但别钻牛角尖，差不多就行", "适合处理细节工作，效率会很高", "注意肠胃，饮食清淡"],
  "天秤座": ["人际和谐，适合调解矛盾", "选择困难时相信直觉", "宜打扮出门，桃花运不错"],
  "天蝎座": ["洞察力敏锐，但别猜忌他人", "适合深度思考，解决遗留难题", "注意隐私保护"],
  "射手座": ["适合学习新技能，好奇心满满", "出行注意安全，检查交通工具", "宜规划旅行，不宜立即出发"],
  "摩羯座": ["事业运上升，适合主动争取机会", "注意劳逸结合，别加班太晚", "宜制定长期计划"],
  "水瓶座": ["创意爆棚，适合头脑风暴", "注意沟通方式，不要太过理想化", "适合公益活动"],
  "双鱼座": ["艺术灵感强，适合创作", "注意现实与幻想的边界", "宜听音乐放松，不宜做重大决策"],
};

const CONSTELLATIONS = [
  "白羊座", "金牛座", "双子座", "巨蟹座", "狮子座", "处女座",
  "天秤座", "天蝎座", "射手座", "摩羯座", "水瓶座", "双鱼座",
];

export function getConstellationTip(weekday: string): { sign: string; tip: string } {
  const weekNum = parseInt(weekday) || 1;
  const idx = weekNum % 12;
  const sign = CONSTELLATIONS[idx];
  const tips = CONSTELLATION_TIPS[sign];
  const dayTip = tips[weekNum % tips.length];
  return { sign, tip: dayTip };
}

// 12生肖当日运势提示
const ZODIAC_TEMPLATES: Record<string, { good: string[]; bad: string[] }> = {
  "鼠": { good: ["小老鼠运势不错，适合团队合作"], bad: ["注意与人沟通的语气"] },
  "牛": { good: ["小牛运势上扬，努力会有回报"], bad: ["别太固执己见"] },
  "虎": { good: ["小虎精力充沛"], bad: ["注意细节，防小人暗算"] },
  "兔": { good: ["小兔人缘好，贵人相助"], bad: ["不宜跳槽或做重大决定"] },
  "龙": { good: ["小龙运势旺盛，万事顺遂"], bad: ["别太张扬，低调行事"] },
  "蛇": { good: ["小蛇直觉敏锐"], bad: ["今日冲蛇，凡事谨慎为上"] },
  "马": { good: ["小马活力满满"], bad: ["冲马煞南，注意交通和方向"] },
  "羊": { good: ["小羊创意力强"], bad: ["注意细节遗漏和财务问题"] },
  "猴": { good: ["小猴灵活机智，应变能力强"], bad: ["不可投机取巧"] },
  "鸡": { good: ["小鸡表达能力好"], bad: ["注意口舌是非"] },
  "狗": { good: ["小狗忠诚可靠，朋友信赖"], bad: ["不要替人担保或借钱"] },
  "猪": { good: ["小猪福气满满，享受生活"], bad: ["不宜投资或大宗消费"] },
};

export function getZodiacTips(chongShengxiao: string, dayShengxiao: string) {
  const result: { type: "good" | "bad" | "warning"; text: string }[] = [];

  // Extract the zodiac being "冲" from the chong string like "冲马 （甲午）煞南"
  const chongMatch = chongShengxiao.match(/冲(\S)/);
  const chongAnimal = chongMatch ? chongMatch[1] : "";

  Object.entries(ZODIAC_TEMPLATES).forEach(([animal, tips]) => {
    if (animal === chongAnimal) {
      result.push({ type: "warning", text: tips.bad[0] });
    } else if (animal === dayShengxiao) {
      result.push({ type: "good", text: tips.good[0] });
    } else {
      result.push({ type: "good", text: tips.good[0] });
    }
  });

  return { all: result, chongAnimal, dayShengxiao };
}

// 时间指引模板
export function getTimeGuide(zhixing: string) {
  const guides: { label: string; time: string; tip: string; emoji: string }[] = [];

  const timeMap: Record<string, string> = {
    "执": "9-11点", "破": "13-15点", "危": "15-17点",
    "成": "7-9点", "收": "11-13点", "开": "5-7点",
    "闭": "17-19点", "建": "7-9点", "除": "9-11点",
    "满": "11-13点", "平": "13-15点", "定": "15-17点",
  };

  const baseTime = timeMap[zhixing] || "9-11点";

  guides.push({ label: "学生党", time: "5-7点", tip: "早晨记忆力最好，适合晨读背书", emoji: "📚" });
  guides.push({ label: "事业党", time: baseTime, tip: "黄金工作时段，处理最重要的任务", emoji: "💼" });
  guides.push({ label: "游戏党", time: "21-23点", tip: "晚上手感最佳，但别熬夜", emoji: "🎮" });
  guides.push({ label: "感情党", time: "19-21点", tip: "适合约会聊天，感情升温的好时机", emoji: "💕" });

  return guides;
}

// 五娃提示
export function getWuxingTips(dayWuxing: string) {
  const element = dayWuxing.charAt(dayWuxing.length - 1) || "土";
  const wuxingMap: Record<string, string> = {
    "金": "金", "木": "木", "水": "水", "火": "火", "土": "土",
  };
  const wx = wuxingMap[element] || "土";

  const tips: Record<string, { name: string; crystal: string; emoji: string; note: string }> = {
    "金": { name: "金娃", crystal: "白水晶", emoji: "💎", note: "注意嗓子不适，多喝温水" },
    "木": { name: "木娃", crystal: "绿幽灵", emoji: "🌿", note: "注意肝胆排毒，早睡早起" },
    "水": { name: "水娃", crystal: "黑曜石", emoji: "💧", note: "注意肾脏，不要憋尿" },
    "火": { name: "火娃", crystal: "红玛瑙", emoji: "🔥", note: "注意心脏，控制情绪波动" },
    "土": { name: "土娃", crystal: "黄水晶", emoji: "🪨", note: "注意脾胃，饮食要规律" },
  };

  return tips[wx];
}

// 祝福语模板
export function getBlessing(zhixing: string, dayGodLuck: string) {
  const blessings: Record<string, string> = {
    "执": "执定安平，百事从顺",
    "破": "破旧立新，顺势而为",
    "危": "危中有机，谨慎前行",
    "成": "成事在天，谋事在人",
    "收": "收获满满，颗粒归仓",
    "开": "开门大吉，万事亨通",
    "闭": "闭门静思，养精蓄锐",
    "建": "建基立业，步步高升",
    "除": "除尘布新，焕然一新",
    "满": "圆满如意，福气满堂",
    "平": "平安是福，岁月静好",
    "定": "定心定性，稳如泰山",
  };
  return blessings[zhixing] || "吉人天相，万事如意";
}

// 核心提示
export function getCoreTips(zhixing: string, dayGodType: string, dayGodLuck: string) {
  const tips: Record<string, { title: string; desc: string }> = {
    "执": { title: "主见性强，守边界感", desc: "今天是执日，适合坚持自己的立场，守好边界，不随波逐流。" },
    "破": { title: "打破常规，勇于尝试", desc: "破日适合推陈出新，不妨试试平时不敢做的事。" },
    "危": { title: "居安思危，未雨绸缪", desc: "危日提醒我们提前做好准备，防患于未然。" },
    "成": { title: "水到渠成，顺其自然", desc: "成日利于收获成果，之前的努力今天会有回报。" },
    "收": { title: "见好就收，落袋为安", desc: "收日适合总结复盘，把手头的事收尾。" },
    "开": { title: "万象更新，宜开新局", desc: "开日大吉，适合开始新项目、新计划。" },
    "闭": { title: "静心沉淀，厚积薄发", desc: "闭日宜静不宜动，适合内省和充电。" },
    "建": { title: "打好基础，稳步前进", desc: "建日适合打地基，为未来铺路。" },
    "除": { title: "除旧迎新，轻装上阵", desc: "除日适合清理杂物、断舍离。" },
    "满": { title: "知足常乐，珍惜当下", desc: "满日提醒我们珍惜已经拥有的。" },
    "平": { title: "平常心，一切刚好", desc: "平日宜保持平常心，不着急不焦虑。" },
    "定": { title: "心态稳定，万事可成", desc: "定日适合做决定，内心稳了外面就稳。" },
  };
  return tips[zhixing] || { title: "顺应天时，活在当下", desc: "每一天都是最好的安排。" };
}
