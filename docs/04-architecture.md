# 架构设计 v1.0

## 整体架构

```
┌─────────────────────────────────────────────┐
│                  浏览器 (Client)              │
│  ┌─────────┐ ┌──────────┐ ┌──────────────┐  │
│  │ 首页组件 │ │ 衣橱组件  │ │  打卡组件     │  │
│  └────┬────┘ └────┬─────┘ └──────┬───────┘  │
│       │           │              │           │
│       ▼           ▼              ▼           │
│  ┌──────────────────────────────────────┐    │
│  │        Supabase JS SDK (Client)       │    │
│  │    Auth / Database / Storage          │    │
│  └──────────────────────────────────────┘    │
│       │           │                           │
└───────┼───────────┼───────────────────────────┘
        │           │
        ▼           ▼
┌───────────┐  ┌──────────────────────┐
│ Open-Meteo │  │  Next.js API Routes  │
│ (天气 API) │  │  /api/almanac        │──────▶ apihz.cn
│ 直接浏览器 │  │  (黄历代理, 避跨域)    │       (黄历 API)
│ 调用，无   │  └──────────────────────┘
│ 需代理     │
└───────────┘

┌─────────────────────────────────────────────┐
│               Supabase Cloud                 │
│  ┌──────────┐ ┌──────────┐ ┌─────────────┐ │
│  │   Auth   │ │PostgreSQL│ │   Storage    │ │
│  │ (用户认证)│ │ (业务数据)│ │ (衣服/打卡照) │ │
│  └──────────┘ └──────────┘ └─────────────┘ │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│             Vercel (部署平台)                 │
│   静态资源 CDN + Serverless Functions       │
└─────────────────────────────────────────────┘
```

## 目录结构

```
赛博黄历穿搭轻应用/
├── CLAUDE.md                 # AI 助手指引
├── docs/                     # 项目规范文档
│   ├── 01-requirements.md
│   ├── 02-tech-stack.md
│   ├── 03-design-spec.md
│   ├── 04-architecture.md
│   ├── 05-implementation-plan.md
│   ├── 06-database-schema.md
│   ├── 07-api-spec.md
│   └── 08-component-tree.md
├── dev-logs/                 # 开发日志
│   └── README.md
├── src/
│   ├── app/                  # Next.js App Router 页面
│   │   ├── layout.tsx        # 根布局 (providers + 导航)
│   │   ├── page.tsx          # 首页 (黄历+穿搭)
│   │   ├── wardrobe/
│   │   │   └── page.tsx      # 衣橱页
│   │   ├── checkin/
│   │   │   └── page.tsx      # 打卡页
│   │   ├── auth/
│   │   │   └── page.tsx      # 登录/注册页
│   │   └── api/
│   │       └── almanac/
│   │           └── route.ts  # 黄历 API 代理
│   ├── components/           # 可复用组件
│   │   ├── ui/               # 基础 UI 组件
│   │   │   ├── Card.tsx
│   │   │   ├── Button.tsx
│   │   │   └── BottomNav.tsx
│   │   ├── AlmanacCard.tsx   # 黄历信息卡
│   │   ├── WeatherCard.tsx   # 天气卡片
│   │   ├── OutfitRecommend.tsx # 穿搭推荐
│   │   ├── WardrobeGrid.tsx  # 衣橱网格
│   │   ├── CheckinCalendar.tsx # 打卡日历
│   │   └── WallpaperGen.tsx  # 壁纸生成器
│   ├── lib/                  # 工具函数和配置
│   │   ├── supabase.ts       # Supabase 客户端
│   │   ├── almanac.ts        # 黄历数据处理
│   │   ├── weather.ts        # 天气数据处理
│   │   ├── outfit-rules.ts   # 穿搭规则引擎
│   │   └── colors.ts         # 颜色映射表
│   └── types/                # TypeScript 类型定义
│       └── index.ts
├── public/                   # 静态资源
│   └── wallpaper-templates/  # 壁纸模板素材
├── .env.local.example        # 环境变量模板
├── tailwind.config.ts
├── next.config.js
└── package.json
```

## 关键设计决策

### 1. 天气数据为何客户端直连

Open-Meteo 支持 CORS，浏览器端可直接 fetch，无需经过 Next.js 服务端代理：
- 减少服务端负载（免费额度更耐用）
- 响应更快（减少一跳）
- 利用浏览器原生 Geolocation API

### 2. 黄历数据为何需要服务端代理

apihz.cn 接口不支持 CORS，浏览器直接调用会跨域报错 → 需要 Next.js API Route 做服务端代理转发。

### 3. 认证采用 Supabase Auth

Supabase Auth 提供完整的邮箱登录方案，前端 SDK 直接调用，无需手写认证逻辑：
- `supabase.auth.signUp()` — 注册
- `supabase.auth.signInWithPassword()` — 登录
- `supabase.auth.signOut()` — 登出
- 数据库 RLS（行级安全）实现用户数据隔离

### 4. 穿搭规则引擎设计

第一版不使用 AI API（节省成本），采用纯规则匹配：

```typescript
推荐 = 颜色筛选(幸运色) + 温度适配(温度区间→品类) + 天气修正(雨/风/晴)
```

规则引擎在客户端运行，不产生额外 API 调用。后续可升级为接入大模型 API。
