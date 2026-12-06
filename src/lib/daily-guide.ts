export type Scene = "daily" | "study" | "work";

export const SCENES: { id: Scene; label: string }[] = [
  { id: "daily", label: "自在生活" },
  { id: "study", label: "认真学习" },
  { id: "work", label: "轻松开工" },
];

interface Activity {
  title: string;
  good: string;
  bad: string;
  scene: Scene;
  weekend?: boolean;
}

// 原创日签文案。日期和场景共同决定结果，刷新页面保持一致。
const ACTIVITIES: Activity[] = [
  { title: "慢慢吃早餐", good: "留十分钟给热乎乎的一餐。", bad: "边刷消息边吃，最后只记住了消息。", scene: "daily" },
  { title: "走一条新路", good: "绕过熟悉的转角，也许会遇见一棵好看的树。", bad: "时间紧的时候，熟悉的路线更安心。", scene: "daily" },
  { title: "给朋友发消息", good: "把刚刚看到的有趣小事分享出去。", bad: "发完就反复等回复，会把好心情耗掉。", scene: "daily" },
  { title: "整理一个角落", good: "只收拾桌面一小块，也算给生活腾了位置。", bad: "从一张桌子整理到整个房间，容易忘了正事。", scene: "daily" },
  { title: "出门晒晒太阳", good: "给眼睛换一片远处的风景。", bad: "把行程排得太满，散步也会变成赶路。", scene: "daily" },
  { title: "翻开一本旧书", good: "上次折角的那一页，还在等你。", bad: "一边看一边挑下一本，这本永远看不完。", scene: "daily", weekend: true },
  { title: "安排一场小出逃", good: "公园、书店和楼下咖啡馆都可以。", bad: "攻略收藏了二十篇，出门的时间已经过去。", scene: "daily", weekend: true },
  { title: "认真休息", good: "空白也是日程表里值得保留的一格。", bad: "躺着还惦记待办，休息的电量充不进去。", scene: "daily", weekend: true },
  { title: "尝一口新口味", good: "给每天差不多的菜单一个小惊喜。", bad: "肚子已经很饱，就把惊喜留给下一顿。", scene: "daily" },
  { title: "睡前放下手机", good: "把最后十五分钟还给自己的睡意。", bad: "再看一条的下一条，通常还有下一条。", scene: "daily" },
  { title: "写下三个小标题", good: "先搭个架子，正文会慢慢找到位置。", bad: "光打磨标题，一整页还是空白。", scene: "study" },
  { title: "做一道熟悉的题", good: "从会做的开始，把手感找回来。", bad: "只挑简单的做，难题还在原地等你。", scene: "study" },
  { title: "复习昨天的笔记", good: "合上书想一遍，再打开查漏。", bad: "把重抄一遍，当成已经记住了。", scene: "study" },
  { title: "问清一个问题", good: "把卡住的地方说具体，就离答案近了一点。", bad: "攒到最后一起问，连问题都记不清了。", scene: "study" },
  { title: "留一段专注时间", good: "手机放远一点，先认真做二十五分钟。", bad: "开着十个页面，注意力也被分成了十份。", scene: "study" },
  { title: "读一篇文章", good: "先抓住它在回答什么，再看用了什么方法。", bad: "只收藏不打开，收藏夹会比你更博学。", scene: "study" },
  { title: "给小组分清任务", good: "写清谁做什么、什么时候汇总。", bad: "一句大家看着办，最后往往只剩一个人在办。", scene: "study" },
  { title: "检查引用来源", good: "顺手记下出处，最后整理时少一点慌张。", bad: "等交稿前再找，那个网页可能怎么也找不到。", scene: "study" },
  { title: "先完成一个小版本", good: "先把意思讲清楚，再让它变好看。", bad: "第一段改了十遍，后面还一字未动。", scene: "work" },
  { title: "把需求写具体", good: "说清目标、交付物和完成标准。", bad: "只说想要高级感，对方只能靠猜。", scene: "work" },
  { title: "给成果做个备份", good: "保存之前，多检查一次文件名和位置。", bad: "以为自动保存了，关页面时才开始心跳。", scene: "work" },
  { title: "发一条清楚的消息", good: "背景、问题、需要的帮助，一次讲明白。", bad: "先发一句在吗，然后把人晾在屏幕前。", scene: "work" },
  { title: "结束一个小待办", good: "勾掉那件十分钟就能做完的小事。", bad: "用清空小任务，逃避真正重要的那一件。", scene: "work" },
  { title: "给今天留点余量", good: "空出半小时，意外来了也有地方放。", bad: "每一分钟都排满，连喝水都要插队。", scene: "work" },
  { title: "记录一个小发现", good: "刚想到的改法，值得先写下来。", bad: "以为自己一定记得，过会儿就只记得想过。", scene: "work" },
  { title: "准时收工", good: "合上电脑之后，今天还有属于你的部分。", bad: "没想好要做什么，就又打开了电脑。", scene: "work" },
];

const PALETTES = [
  { name: "杏仁黄", hex: "#DFC381", companions: [{ name: "燕麦白", hex: "#EEE8DC" }, { name: "茶褐", hex: "#84644D" }], color: "黄", phrase: "把温柔穿在身上。", outfit: "杏色针织搭配浅色下装，用一件茶褐色配饰收尾。" },
  { name: "鼠尾草绿", hex: "#9AAA86", companions: [{ name: "奶油白", hex: "#F0EADD" }, { name: "深橄榄", hex: "#666F54" }], color: "绿", phrase: "像走进一小片森林。", outfit: "绿色上衣搭配奶油白长裤，轻轻松松就很舒服。" },
  { name: "雾霾蓝", hex: "#94AAB8", companions: [{ name: "云朵白", hex: "#E9E7E1" }, { name: "炭灰", hex: "#686C70" }], color: "蓝", phrase: "留一点天空的颜色。", outfit: "蓝色衬衫叠穿浅色内搭，深灰下装让配色更安静。" },
  { name: "豆沙粉", hex: "#C89D95", companions: [{ name: "米白", hex: "#EDE3D5" }, { name: "可可棕", hex: "#8C7062" }], color: "粉", phrase: "今天也值得被温柔对待。", outfit: "豆沙色上衣搭配米白下装，一双棕色鞋子刚刚好。" },
  { name: "焦糖棕", hex: "#B48B61", companions: [{ name: "暖奶白", hex: "#EEE5D6" }, { name: "墨黑", hex: "#4B4742" }], color: "棕", phrase: "让日常多一点暖意。", outfit: "棕色外搭和暖白内层配在一起，深色下装利落好穿。" },
];

const BLESSINGS = ["把日子过成自己喜欢的样子。", "慢一点，好事也会慢慢发生。", "允许普通的一天，也有小小的光。", "先照顾好自己，再去遇见好事。", "今天的小进步，也值得认真庆祝。", "生活有时没答案，出门走走也很好。", "愿你手里的小事，都有温柔的回应。"];
const DRINKS = ["温热的桂花乌龙", "一杯刚好的白开水", "少糖的热可可", "淡淡的茉莉花茶", "一杯燕麦拿铁", "暖暖的红枣茶", "清爽的柠檬水"];
const DIRECTIONS = ["窗边", "安静的角落", "有自然光的位置", "熟悉的书桌", "离手机远一点的地方"];
const ACTIONS = ["给一直惦记的人发一句问候。", "拍一张路上让你停下来的风景。", "收起手机，专心吃完一顿饭。", "写下今天已经完成的一件小事。", "把桌上最碍眼的那样东西收好。", "出门走十分钟，看看天空。", "给明天的自己留一张小纸条。"];
const LUNAR_DAYS = ["初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十", "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十", "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十"];

export function formatLocalDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) && formatLocalDate(date) === value ? date : null;
}

export function shiftDate(value: string, offset: number): string {
  const date = parseDate(value);
  if (!date) return formatLocalDate();
  date.setDate(date.getDate() + offset);
  return formatLocalDate(date);
}

function hash(value: string): number {
  let result = 2166136261;
  for (const letter of value) {
    result = Math.imul(result ^ letter.charCodeAt(0), 16777619);
  }
  return result >>> 0;
}

export function getDailyGuide(value: string, scene: Scene = "daily") {
  const date = parseDate(value) ?? new Date();
  const dateKey = formatLocalDate(date);
  const lunarParts = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", { month: "long", day: "numeric" }).formatToParts(date);
  const lunarMonth = lunarParts.find((part) => part.type === "month")?.value ?? "";
  const lunarDay = Number(lunarParts.find((part) => part.type === "day")?.value);
  const seed = hash(`${dateKey}:${scene}`);
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  const pool = ACTIVITIES.filter((item) => (item.scene === scene || item.scene === "daily") && (!item.weekend || weekend));
  const ranked = pool.map((activity, index) => ({ activity, score: hash(`${dateKey}:${scene}:${index}`) })).sort((a, b) => a.score - b.score);
  const sceneItems = ranked.filter((item) => item.activity.scene === scene).map((item) => item.activity);
  const dailyItems = ranked.filter((item) => item.activity.scene === "daily").map((item) => item.activity);
  const selected = scene === "daily" ? dailyItems.slice(0, 6) : [sceneItems[0], dailyItems[0], sceneItems[1], sceneItems[2], dailyItems[1], sceneItems[3]];
  const palette = PALETTES[hash(`${dateKey}:palette`) % PALETTES.length];
  const specialDays: Record<string, string> = {
    "01-01": "新年的第一页，留给一个小愿望。",
    "05-20": "喜欢可以大方表达，也记得喜欢自己。",
    "10-01": "把今天留给休息，或一段说走就走的散步。",
    "12-31": "给这一年的自己写一句谢谢。",
  };
  return {
    date: dateKey,
    weekday: new Intl.DateTimeFormat("zh-CN", { weekday: "long" }).format(date),
    lunar: `${lunarMonth}${LUNAR_DAYS[lunarDay - 1] ?? ""}`,
    weekend,
    scene,
    good: selected.slice(0, 3),
    bad: selected.slice(3, 6),
    palette,
    blessing: BLESSINGS[seed % BLESSINGS.length],
    drink: DRINKS[seed % DRINKS.length],
    seat: DIRECTIONS[hash(`${dateKey}:seat`) % DIRECTIONS.length],
    inspiration: 3 + seed % 3,
    action: ACTIONS[hash(`${dateKey}:action:${scene}`) % ACTIONS.length],
    special: specialDays[dateKey.slice(5)] ?? (weekend ? "周末到了，给生活留一点空白。" : "把一件小事做好，就算好好开了场。"),
  };
}

export type DailyGuide = ReturnType<typeof getDailyGuide>;
