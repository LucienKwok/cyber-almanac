# Supabase 项目创建指南

## 第一步：注册 Supabase

1. 打开 https://supabase.com/dashboard
2. 点击 "Start your project"（用 GitHub 登录）
3. 免费层无需绑信用卡

## 第二步：创建项目

1. 点击 "New project"
2. 选择 Organization（默认即可）
3. **Name**：填写 `cyber-almanac`
4. **Database Password**：设置一个强密码（记住它，后面要用）Aa060904@gzh
5. **Region**：选 `Northeast Asia (Tokyo)` 或 `Southeast Asia (Singapore)`，国内连更快
6. 点击 "Create project"，等待 2 分钟

## 第三步：获取 API Keys

1. 项目创建后，左侧菜单 → Settings → API
2. 复制 **Project URL** 和 **anon public key**
3. 贴到项目根目录的 `.env.local` 文件中：

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh......
```

## 第四步：执行建表 SQL

1. 左侧菜单 → SQL Editor
2. 点击 "New query"
3. 复制 [`docs/06-database-schema.md`](./06-database-schema.md) 中的全部 SQL
4. 粘贴进去，点击 "Run"
5. 确认三张表（wardrobe_items, checkins, user_rewards）创建成功

## 第五步：创建 Storage Bucket

1. 左侧菜单 → Storage
2. 点击 "New bucket"
3. 创建两个 bucket：
   - `wardrobe-images`（衣橱照片）
   - `checkin-photos`（打卡照片）
4. 两个 bucket 都设为 **Private**（非公开）

## 第六步：启用 Auth

1. 左侧菜单 → Authentication → Providers
2. 确认 **Email** provider 已启用（默认就是）
3. 可选：关闭 "Confirm email"（开发阶段方便测试）
   - Settings → Authentication → Auth Settings → 关闭 "Confirm email"

## 完成

回到项目，重启开发服务器 `npm run dev`，登录功能即可使用。
