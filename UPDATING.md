# 更新照片地图

1. **增改地点**　打开 [site/data/places.json](site/data/places.json)，在 `places` 数组内复制一整行。去过的可复制 `san-francisco`，已订的可复制 `new-york`。改成唯一的 `id`、城市名 `name`、州缩写 `region` 和市中心 `lat`、`lng`（保留两位小数）。行之间用逗号分隔，最后一行不加逗号。把顶层 `updated` 改成本次更新的月份。
2. **填写状态**　去过用 `"status": "visited"`，月份未知时 `when` 留空。已订用 `"status": "planned"`，必填出发月 `when`，跨月可加结束月 `until`。月份用 `YYYY-MM`。`note` 可留空，不写具体日期或住宿信息。同州同月自动合并，州全名可在 `regionNames` 补充，`short` 可缩短列表里的地名。
3. **行程结束**　无需手改。访客在结束月（未填 `until` 时看 `when`）之后打开页面，会看到“去过”。确认成行后建议把源文件改为 `visited`。加 `"status_lock": true` 可暂停自动转换。取消的行程请移除，改期请改月份。
4. **关联照片**　在 [site/data/photos.json](site/data/photos.json) 找到照片，把 `city` 填成与地点 `name` 完全相同的文字，`state` 填对应的 `region`。有照片的已去地点会出现可点的细环。
5. **本地预览**　在项目根目录运行 `python3 -m http.server 8733 --bind 127.0.0.1 --directory site`，打开 [地图](http://127.0.0.1:8733/index.html#map)。服务已运行时保存后刷新即可。双击离线版需重新导出，运行 `python3 scripts/export-site.py --offline ./offline-new`，目标请选尚不存在的目录。
