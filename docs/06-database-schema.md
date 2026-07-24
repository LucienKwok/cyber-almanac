# 数据库设计 v1.0

## Supabase 项目配置

- 数据库：PostgreSQL 15（Supabase 托管）
- 认证：Supabase Auth（邮箱 + 密码）
- 存储：Supabase Storage（S3 兼容）

---

## 建表 SQL

在 Supabase SQL Editor 中依次执行以下 SQL：

### 1. wardrobe_items — 衣橱

```sql
CREATE TABLE wardrobe_items (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  category    TEXT NOT NULL CHECK (category IN ('上衣', '裤子', '裙子', '外套', '连衣裙', '鞋子', '配饰', '其他')),
  color       TEXT NOT NULL CHECK (color IN ('红', '白', '黑', '黄', '蓝', '绿', '紫', '灰', '粉', '棕', '橙')),
  note        TEXT,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- RLS: 用户只能读写自己的衣橱
ALTER TABLE wardrobe_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户只能查看自己的衣物"
  ON wardrobe_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能插入自己的衣物"
  ON wardrobe_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "用户只能更新自己的衣物"
  ON wardrobe_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能删除自己的衣物"
  ON wardrobe_items FOR DELETE
  USING (auth.uid() = user_id);
```

### 2. checkins — 打卡记录

```sql
CREATE TABLE checkins (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  checkin_date  DATE NOT NULL,
  photo_url     TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, checkin_date)  -- 每天只能打一次卡
);

-- RLS
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户只能查看自己的打卡记录"
  ON checkins FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能插入自己的打卡记录"
  ON checkins FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### 3. user_rewards — 奖励记录

```sql
CREATE TABLE user_rewards (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak  INT DEFAULT 0,
  longest_streak  INT DEFAULT 0,
  last_checkin    DATE,
  unlocked_badges JSONB DEFAULT '[]'::jsonb,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- RLS
ALTER TABLE user_rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "用户只能查看自己的奖励"
  ON user_rewards FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能更新自己的奖励"
  ON user_rewards FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "用户只能插入自己的奖励记录"
  ON user_rewards FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

### 4. Storage Bucket

```sql
-- 在 Supabase Dashboard → Storage 中手动创建以下 Bucket：

-- Bucket 1: wardrobe-images  (衣橱照片)
--   - Public: NO (私有)
--   - RLS Policy: 用户只能访问自己的文件

-- Bucket 2: checkin-photos   (打卡照片)
--   - Public: NO (私有)
--   - RLS Policy: 用户只能访问自己的文件
```

Storage Bucket RLS 策略：

```sql
-- wardrobe-images 读取策略
CREATE POLICY "用户只能查看自己的衣橱照片"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'wardrobe-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- wardrobe-images 上传策略
CREATE POLICY "用户可以上传衣橱照片"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'wardrobe-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- checkin-photos 同理
CREATE POLICY "用户只能查看自己的打卡照片"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'checkin-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "用户可以上传打卡照片"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'checkin-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
```

---

## ER 关系图

```
auth.users (Supabase 内置)
  │
  ├── 1:many ── wardrobe_items
  │               ├── id
  │               ├── user_id (FK)
  │               ├── image_url
  │               ├── category
  │               ├── color
  │               └── created_at
  │
  ├── 1:many ── checkins
  │               ├── id
  │               ├── user_id (FK)
  │               ├── checkin_date (UNIQUE per user per day)
  │               └── photo_url
  │
  └── 1:1 ────── user_rewards
                  ├── user_id (FK, UNIQUE)
                  ├── current_streak
                  ├── longest_streak
                  ├── last_checkin
                  └── unlocked_badges
```

## 索引

```sql
CREATE INDEX idx_wardrobe_user ON wardrobe_items(user_id);
CREATE INDEX idx_checkins_user_date ON checkins(user_id, checkin_date DESC);
CREATE INDEX idx_rewards_user ON user_rewards(user_id);
```
