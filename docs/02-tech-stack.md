# 技术选型文档 v1.0

## 选型原则

1. **零成本优先** — 所有服务必须在免费额度内运行
2. **国内可访问** — 不依赖需要科学上网的服务
3. **低维护** — 尽量 Serverless，无需管理服务器
4. **渐进式** — 从简单方案开始，预留升级空间

## 技术栈总览

| 层面 | 选型 | 版本 | 免费额度 |
|------|------|------|----------|
| 前端框架 | Next.js (App Router) | 14.x | — |
| 样式方案 | Tailwind CSS | 3.x | — |
| 语言 | TypeScript | 5.x | — |
| 后端 | Next.js API Routes | — | Vercel 免费层 |
| 数据库 | Supabase (PostgreSQL) | — | 500MB / 50K MAU |
| 文件存储 | Supabase Storage | — | 1GB |
| 用户认证 | Supabase Auth | — | 50K MAU |
| 黄历数据 | apihz.cn API | — | 免费无限制 |
| 天气数据 | Open-Meteo API | — | 免费 / 无 Key |
| 部署平台 | Vercel | — | 100GB 带宽/月 |

## 各选型理由

### Next.js 14 (App Router)

- 前后端一体，API Routes 可直接代理第三方接口，解决浏览器跨域问题
- Vercel 原生支持，一键部署
- React Server Components 减少客户端 JS 体积，首屏更快

### Tailwind CSS

- 原子化 CSS，开发效率高
- 自定义色板方便（淡黄色主题只需配置几个颜色变量）
- 内置响应式断点，移动端适配成本低

### Supabase

- 开源 Firebase 替代，免费层对个人项目足够友好
- 同时提供数据库 + 认证 + 存储，不需要对接多个服务
- 提供 JS SDK，前端直接调用，减少后端代码量
- 国内访问速度可接受

### apihz.cn（黄历 API）

- 每日调用无上限，完全免费
- 数据全面：农历、宜忌、五行、星宿、时辰吉凶等
- 有公共测试 ID，零配置即可开发

### Open-Meteo（天气 API）

- 完全免费，无需注册，无需 API Key
- 支持 CORS，浏览器端可直接 fetch
- 全球覆盖，1-11km 分辨率
- 开源项目，非营利组织维护，稳定性好

## 不选（及原因）

| 方案 | 不选原因 |
|------|----------|
| OpenAI/Claude API | 需要付费，第一版用规则匹配即可 |
| VPS 自建 | 需要运维，超出小白能力范围 |
| 微信小程序 | 需要审核、认证（企业资质），开发周期长 |
| Firebase | 国内访问不稳定，部分服务被墙 |
| OpenWeatherMap | 需要注册 API Key，限制较多 |
