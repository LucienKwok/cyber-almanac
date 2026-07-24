# API 接口规范 v1.0

## 内部 API（Next.js API Routes）

### GET /api/almanac

代理 apihz.cn 黄历接口，解决浏览器跨域问题。

**请求**：
```
GET /api/almanac?date=2026-07-25
```
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| date | string | 否 | 日期 YYYY-MM-DD，不传则默认明天 |

**响应**（成功 200）：
```json
{
  "success": true,
  "data": {
    "solar_date": "2026-07-25",
    "lunar_date": "农历六月十一",
    "lunar_year": "丙午年",
    "lunar_month": "六月",
    "lunar_day": "十一",
    "yi": ["祭祀", "祈福", "出行", "嫁娶"],
    "ji": ["开市", "动土", "安葬"],
    "wuxing": "火",
    "lucky_color": "红",
    "lucky_direction": "正南",
    "shengxiao_chong": "冲鼠煞北",
    "pengzu_baiji": "庚不经络织机虚张"
  }
}
```

**响应**（失败）：
```json
{
  "success": false,
  "error": "黄历服务暂不可用，请稍后重试"
}
```

---

## 外部 API

### apihz.cn — 黄历接口

**基础 URL**：`https://cn.apihz.cn/api/time/getzdday.php`

**参数**（GET）：
| 参数 | 说明 | 示例 |
|------|------|------|
| id | API ID（测试用 88888888） | 88888888 |
| key | API Key（测试用 88888888） | 88888888 |
| year | 年 | 2026 |
| month | 月 | 7 |
| day | 日 | 25 |

**返回字段**（关键字段）：
- `lunar` — 农历日期
- `year` / `month` / `day` — 公历
- `yi` / `ji` — 宜/忌
- `wuxing` — 五行
- `baiji` — 彭祖百忌
- 需要自行从返回数据中提取"幸运色"（通常从五行推导或 API 直接返回）

---

### Open-Meteo — 天气接口

**基础 URL**：`https://api.open-meteo.com/v1/forecast`

**参数**（GET）：
| 参数 | 示例值 | 说明 |
|------|--------|------|
| latitude | 22.5431 | 纬度 |
| longitude | 114.0579 | 经度 |
| daily | temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max | 按日数据 |
| timezone | Asia/Shanghai | 时区 |
| forecast_days | 2 | 只需要今明两天 |

**天气代码映射**（WMO Weather Codes）：
```
0: 晴天,  1-3: 多云,  45-48: 雾,
51-55: 小雨,  61-65: 雨,  71-77: 雪,
80-82: 阵雨,  95-99: 雷暴
```

**返回示例**：
```json
{
  "daily": {
    "time": ["2026-07-24", "2026-07-25"],
    "temperature_2m_max": [32.5, 33.1],
    "temperature_2m_min": [26.8, 27.2],
    "weather_code": [1, 3],
    "precipitation_probability_max": [10, 30]
  }
}
```

---

## Supabase SDK 调用（客户端）

这些不是 HTTP API，而是 JS SDK 方法调用。

### Auth

```
supabase.auth.signUp({ email, password })
supabase.auth.signInWithPassword({ email, password })
supabase.auth.signOut()
supabase.auth.getSession()
```

### Database

```
supabase.from('wardrobe_items').select('*').eq('user_id', uid)
supabase.from('wardrobe_items').insert({...})
supabase.from('wardrobe_items').delete().eq('id', id)

supabase.from('checkins').select('*').eq('user_id', uid).order('checkin_date', { ascending: false })
supabase.from('checkins').insert({...})

supabase.from('user_rewards').select('*').eq('user_id', uid).single()
supabase.from('user_rewards').upsert({...})
```

### Storage

```
supabase.storage.from('wardrobe-images').upload(path, file)
supabase.storage.from('wardrobe-images').getPublicUrl(path)
supabase.storage.from('wardrobe-images').remove([path])
```
