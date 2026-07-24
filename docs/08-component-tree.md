# 组件树 v1.0

## 全局布局

```
RootLayout (src/app/layout.tsx)
├── SupabaseProvider     — 认证状态上下文
├── BottomNav            — 底部导航栏
└── {children}           — 页面内容
```

## 页面组件

### 首页 (`/`)

```
HomePage
├── DateBanner           — 明日期 + 农历横幅
├── WeatherCard          — 天气卡片（温度、天气图标、穿衣提示）
│   └── WeatherIcon      — 天气图标（晴/雨/云/雪）
├── LuckyColorWheel      — 幸运色大色块展示
├── AlmanacCard          — 黄历信息卡
│   ├── YiJiList         — 宜/忌列表
│   └── WuxingBadge      — 五行属性标签
├── OutfitRecommend      — 穿搭推荐卡片
│   ├── OutfitItem       — 单个推荐单品（图+文）
│   └── WeatherTip       — 天气提示（"今天有雨，建议带伞"）
└── BottomNav            — 底部导航
```

### 衣橱页 (`/wardrobe`)

```
WardrobePage
├── WardrobeHeader       — 标题 + "添加衣服"按钮
├── WardrobeGrid         — 衣服网格列表
│   └── WardrobeItem     — 单个衣服卡片（图+色+品类）
│       └── ItemMenu     — 编辑/删除操作菜单
├── AddItemModal         — 添加衣物弹窗
│   ├── PhotoUploader    — 照片上传组件
│   ├── CategorySelect   — 品类选择（上衣/裤子/...）
│   └── ColorPicker      — 颜色选择器
├── MatchResultModal     — 匹配结果弹窗
│   └── OutfitCombo      — 穿搭组合展示（几件衣服拼在一起）
└── BottomNav
```

### 打卡页 (`/checkin`)

```
CheckinPage
├── CheckinButton        — 大打卡按钮（今日已打/未打）
├── CheckinPhotoUpload   — 打卡照片上传
├── StreakCalendar       — 7天连续日历条
│   └── DayCell          — 每天状态（已完成/今天/未完成）
├── ProgressBar          — 打卡进度条 "3/7 天"
├── RewardModal          — 7天达成弹窗
│   ├── WallpaperPreview — 壁纸预览
│   └── DownloadButton   — 下载壁纸按钮
└── BottomNav
```

### 登录页 (`/auth`)

```
AuthPage
├── AuthTabs             — 登录/注册切换
├── LoginForm            — 登录表单（邮箱+密码）
└── RegisterForm         — 注册表单（邮箱+密码+确认密码）
```

## 基础 UI 组件 (`components/ui/`)

| 组件 | 文件 | 用途 |
|------|------|------|
| Card | `Card.tsx` | 通用卡片容器（背景+圆角+阴影） |
| Button | `Button.tsx` | 通用按钮（主/次/禁用） |
| BottomNav | `BottomNav.tsx` | 底部三Tab导航 |
| Skeleton | `Skeleton.tsx` | 骨架屏加载态 |
| Modal | `Modal.tsx` | 通用弹窗容器 |
| Spinner | `Spinner.tsx` | 加载旋转动画 |
| EmptyState | `EmptyState.tsx` | 空状态占位（"还没有衣服哦"） |
| ErrorCard | `ErrorCard.tsx` | 错误提示卡片 |

## 数据流

```
Supabase Auth Session
  │
  ├──→ SupabaseProvider (context)
  │     ├──→ AuthPage (登录/注册)
  │     ├──→ WardrobePage (需登录)
  │     └──→ CheckinPage (需登录)
  │
  ├──→ Supabase DB
  │     ├──→ wardrobe_items ←→ WardrobeGrid
  │     ├──→ checkins ←→ StreakCalendar
  │     └──→ user_rewards ←→ ProgressBar
  │
  ├──→ Supabase Storage
  │     ├──→ wardrobe-images ←→ PhotoUploader
  │     └──→ checkin-photos ←→ CheckinPhotoUpload
  │
  ├──→ /api/almanac (Next.js API Route) ←→ AlmanacCard
  │
  └──→ Open-Meteo (浏览器直连) ←→ WeatherCard
```
