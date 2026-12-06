# 赛博黄历穿搭

保留淡黄、暖白和朱红的视觉风格，结合生活日签、每日配色、电子衣橱和生活打卡。

## 本地作品集预览

运行以下命令生成 `preview/index.html`。页面支持切换日签、收藏、生成图片、添加衣服和打卡，衣橱和打卡数据保存在当前浏览器。天气需要联网，传统黄历查询需要启动 Next.js 服务。

```sh
npm ci
npm run build:preview
```

在 Mac 上可运行 `python3 preview/weather-server.py` 启动本地预览，或者双击 `preview/启动赛博黄历.command`。保持终端窗口打开，天气请求通过本地服务处理。

## Next.js 项目

```sh
npm ci
npm run dev
```

默认显示明天的日签。日期与场景共同决定生活宜忌，配色按日期固定。切换场景不会改变当日配色。日签文案和新页面独立编写，功能灵感参考 gDEV 日签。原项目地址为 https://github.com/liangdong-ttm/gdev-fortune 。

未配置 Supabase 时，衣橱和打卡使用浏览器本地保存。配置后仍使用原有账号、数据库和存储功能。环境变量参考 `.env.local.example`，密钥应仅放在本机环境文件中。

生活日签是娱乐内容。农历日期由浏览器日期格式化功能生成。传统宜忌来自原有黄历接口，服务不可用时页面会显示提示。天气来自 Open-Meteo，查询日期与日签所选日期一致。

本地衣橱最多保存 5 件衣服。打卡保留文字历史和最近 14 次记录的照片。清除浏览器数据会清除本地记录。
城市坐标整理自 public-wheels/china-cities（2017 年数据），原始数据来源为和风天气；许可见 CITY-DATA-LICENSE.txt。
