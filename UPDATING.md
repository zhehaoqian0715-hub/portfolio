# 更新照片地图

1. **增改地点**　打开 [site/data/places.json](site/data/places.json)，在 `places` 数组内复制一整行。去过的可复制 `san-francisco`，已订的可复制 `new-york`。改成唯一的 `id`、城市名 `name`、州缩写 `region` 和市中心 `lat`、`lng`（保留两位小数）。行之间用逗号分隔，最后一行不加逗号。把顶层 `updated` 改成本次更新的月份。
2. **填写状态**　去过用 `"status": "visited"`，月份未知时 `when` 留空。已订用 `"status": "planned"`，必填出发月 `when`，跨月可加结束月 `until`。月份用 `YYYY-MM`。`note` 可留空，不写具体日期或住宿信息。同州同月自动合并，州全名可在 `regionNames` 补充，`short` 可缩短列表里的地名。
3. **行程结束**　无需手改。访客在结束月（未填 `until` 时看 `when`）之后打开页面，会看到“去过”。确认成行后建议把源文件改为 `visited`。加 `"status_lock": true` 可暂停自动转换。取消的行程请移除，改期请改月份。
4. **关联照片**　在 [site/data/photos.json](site/data/photos.json) 找到照片，把 `city` 填成与地点 `name` 完全相同的文字，`state` 填对应的 `region`。有照片的已去地点会出现可点的细环。
5. **本地预览**　在项目根目录运行 `python3 -m http.server 8733 --bind 127.0.0.1 --directory site`，打开 [地图](http://127.0.0.1:8733/index.html#map)。服务已运行时保存后刷新即可。双击离线版需重新导出，运行 `python3 scripts/export-site.py --offline ./offline-new`，目标请选尚不存在的目录。

地图邮戳会跟随所选地区或城市切换。路线默认关闭。没有足够的出行月份时，勾选 “Trace album order” 会按地点在相册中首次出现的顺序连线。月份足以连线时，开关会改为按月份显示。没有明确先后顺序的同月多地不会串联。

## Courtside 球票

- [票面](http://127.0.0.1:8733/index.html#ticket)的下一场以克利夫兰当地日期为准，开球后跳到下一场。浏览到票根附近时会查询 [ESPN 的骑士赛程](https://site.api.espn.com/apis/site/v2/sports/basketball/nba/teams/cle/schedule)，同一页面保持可见时约每 30 分钟复查一次。没有确认开球时间的比赛会跳过。
- 离线时使用 [site/data/cavaliers.json](site/data/cavaliers.json)。最后一场开球后隐藏赛程行。新赛季、季后赛或改期后，可在项目根目录运行 `node scripts/refresh-cavaliers.js` 更新离线副本，再运行 `node --test scripts/*.test.js` 检查。离线导出包需重新导出才会纳入新数据。
- 队徽、球队和五件球衣按个人观赛经历编排。换队时要手动核对球队和数据源。新增比赛节点可改 [site/index.html](site/index.html) 中的 `data-year`、`data-stat`、`data-story`。把比赛出处补到 [TICKET-CREDITS.md](TICKET-CREDITS.md)。

## 分享图与网址

- 准备发布时在本项目根目录运行 `python3 scripts/export-site.py --update`，自动按香槟当地日期更新卷尾的 Last developed，同步页面的规范网址、分享链接、`robots.txt` 和 `sitemap.xml`。此命令只更新本地文件。站点地图不列入 404 和未列出的 MSBA Planner，后者仍可通过原链接访问。
- 分享图是静态 JPEG。需要换图时在本项目根目录运行 `python3 -m http.server 8744 --bind 127.0.0.1`，分别打开[首页画板](http://127.0.0.1:8744/scripts/share-card.html)和[摄影画板](http://127.0.0.1:8744/scripts/share-card.html#photography)。等字体和图片载入后，以 1200 × 630 像素导出画板，替换 `site/assets/share/` 里的 `zhehao-qian.jpg` 和 `photography.jpg`。原始照片不需要替换。
- 对外发布只导出 `site/` 的网页资源，继续用原 Sites 项目，在 `.openai/hosting.json` 保留 `static.not_found_handling` 的 `404-page` 设置。Spaceship 已将 `www` 永久转发至 `https://zhehaoqian.space/`，保留末尾的斜杠和现有主域名解析。
