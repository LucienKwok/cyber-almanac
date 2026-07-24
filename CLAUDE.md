# CLAUDE.md — 赛博黄历穿搭轻应用

## 项目概述

融合中国传统黄历 + 天气感知 + 穿搭推荐的网页应用。详情见 `docs/01-requirements.md`。

## 你是用户的对口工程师

用户是不懂代码的小白。解释技术问题时用比喻和类比，不要说术语。每完成一个功能点要向用户展示结果（截图或描述），让用户确认后再继续。

## 重要规则

### 开发节奏
- **严格按 Phase 执行**，不要跳步或跨步
- 每个 Phase 完成后必须验证，确认无误再做下一个
- 不要一口气做太多——每轮对话专注一个 Phase
- 执行计划详见 `docs/05-implementation-plan.md`

### 文档先行
- 所有代码变更前，先检查对应规范文档
- 规范文档是唯一权威来源

### 质量要求
- 每个 Phase 完成后更新 `dev-logs/` 日志
- 有报错立刻记录，不要掩盖
- 做完功能要验证，不是写完了事

## 规范文档索引

| 文档 | 路径 | 何时查阅 |
|------|------|----------|
| 需求文档 | `docs/01-requirements.md` | 不确定功能边界时 |
| 技术选型 | `docs/02-tech-stack.md` | 想换技术方案时（先读这里，不要随便换） |
| 设计规范 | `docs/03-design-spec.md` | 写 UI 组件前 |
| 架构设计 | `docs/04-architecture.md` | 不确定文件放哪里、数据怎么流时 |
| 执行计划 | `docs/05-implementation-plan.md` | 每次开始新 Phase 前 |
| 数据库设计 | `docs/06-database-schema.md` | 建表/写 SQL 前 |
| API 规范 | `docs/07-api-spec.md` | 调接口前 |
| 组件树 | `docs/08-component-tree.md` | 创建新组件前（确认组件层级和 props） |

## 开发日志

每次开发会话结束后，在 `dev-logs/YYYY-MM-DD.md` 记录：
- 完成事项（具体做了什么 + 验证结果）
- 待办事项（下一步）
- 遇到的问题和解决方案

模板参考 `dev-logs/README.md`。

## 技术栈速查

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth + Database + Storage)
- apihz.cn (黄历 API) — 服务端代理
- Open-Meteo (天气 API) — 客户端直连
- Vercel (部署)

## 当前状态

- [x] Phase 0 — 环境准备（规范文档就绪）
- [ ] Phase 1 — 项目脚手架
- [ ] Phase 2 — 黄历数据接入
- [ ] Phase 3 — 天气 + 穿搭推荐
- [ ] Phase 4 — Supabase 集成 + 认证
- [ ] Phase 5 — 电子衣橱
- [ ] Phase 6 — 运势打卡
- [ ] Phase 7 — 部署上线
