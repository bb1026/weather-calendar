# 日历订阅链接生成器

生成天气与节日日历订阅链接的单页工具，添加到 Apple / Google 日历后自动更新。

- 在线页面：https://bb1026.github.io/weather-calendar/
- 天气订阅接口：`https://0515364.xyz/calendar/weather.ics?city=singapore,putian&days=7`
  - `city`：城市列表，逗号分隔，可多选；预设 `singapore` / `putian` / `xiamen` / `fuzhou` / `quanzhou`，也可写任意城市名（如 `北京`）
  - `days`：预报天数 1–10，默认 7
  - `loc`：自定义坐标，如 `loc=1.3521,103.8198,新加坡;25.431,119.007,莆田`
- 节日订阅接口：`https://0515364.xyz/calendar/calendar.ics`（上一年+当年+下一年，自动滚动）
  - 指定年份：`https://0515364.xyz/calendar/calendar.ics?year=2028`

天气接口实现在本仓库 `worker/`（Cloudflare Worker `weather-ics`，路由 `0515364.xyz/calendar/weather.ics*`）。节日接口实现在 [bb1026/web](https://github.com/bb1026/web) 仓库的 `Cloudflare/calendar-ics/`。天气数据来自 MET Norway。

## 页面与域名

- 生成页面在本仓库 `index.html`，绑定域名 https://weather.0515364.xyz （GitHub Pages 自定义域名，`CNAME` 文件）
- 页面顶部显示当前位置天气预报，可搜索城市；城市选择支持热门城市、国内省/市/区县下拉、国外国家/城市下拉
- `weather.ics` 是默认订阅（新加坡+莆田）的静态快照，仅作示例；实时订阅请用上面的动态接口链接
