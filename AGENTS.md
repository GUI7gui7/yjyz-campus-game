# 协作指南

适用于本仓库的开发者和编码助手。玩法与运行方式见 [README](README.md)。下文的源码路径以 `game-source/` 为起点，命令在仓库根目录执行。

## 开始修改

1. 先用 `git status -sb` 确认分支和已有改动。保留其他人未提交的工作，提交时只选择本次任务涉及的文件。
2. 按下表定位源码。改动游戏逻辑时沿着 `modules.json` 检查依赖和后续覆盖同名函数的脚本。
3. 修改源码后重新构建。根目录下的 `dist/` 和 `outputs/` 是生成目录，手改的内容会在下次构建时丢失。

| 要改的内容 | 从这里开始 |
| --- | --- |
| 地点、楼层、出生点和移动 | `src/core/base.js` 的 `sites`、`spots` 和坐标变换，`src/core/sim.js` 的 `move`、`destination` 和 `navigation` |
| 楼体、房间、道路与人群 | `src/buildings/` 中对应场馆和 `rooms.js`，`src/world/` 中的 `streets.js`、`perimeter.js`、`people.js` |
| 课表、班级和考试 | `src/core/sim.js` 保存和切换课表，`src/ui/menus.js` 编辑课表，`src/school/` 管理选课、课堂和考试 |
| 步行路线和十班同学 | `src/life/route-guide.js` 生成室外路线和楼内转向，`src/life/trail.js` 在场景中绘制金线和转向标记，`src/core/sim.js` 的 `brotherRoom` 决定十班教室，`src/life/brother.js` 管理大哥的出场、对话与球场回访。 |
| 宿舍、同行与读档 | `src/life/roommates.js` 处理日常，`bedtime.js` 负责睡眠，`encounter.js` 负责偶遇，`checkpoint.js` 负责位置和指引存档。`src/world/companion.js` 控制同行者的模型与移动。 |
| 听讲与举手 | `src/school/lectures.js` 提供讲稿，`listen.js` 管理座位和字幕，`raise-hand.js` 处理问答 |
| 每日任务和运动 | `src/life/daily-challenges.js` 生成任务、结算奖励和投篮，`mission-board.js` 渲染任务面板，`src/activities/` 包含短跑、游泳及其他活动 |
| 校园手帐与剧情 | `src/life/mission-board.js` 和 `web/diary.css` 管理手帐，`broadcast.js` 记录校庆进度，`meal-invites.js` 处理饭点邀约，`bonds.js` 与 `youth.js` 共享关系状态。`src/ui/novel.js`、`src/ui/portrait.js` 和 `web/novel.css` 负责对话与立绘。 |
| 键鼠、触控、画面和音频 | `src/core/main.js` 的输入、视口和渲染循环，`src/ui/hud.js` 的交互提示，`src/ui/campus-music.js` 的配乐设置 |
| 页面与缓存 | `web/page.html` 的 DOM 和基础样式，`web/features.css` 的功能与横屏样式，`web/startup.js` 的网站加载提示，`web/campus-offline.js` 的离线逻辑 |

## 加载和资源约定

- 采用 UTF-8、LF，沿用相邻代码的命名和缩进。新增脚本放进对应的 `src/` 子目录，文件名用小写和连字符。
- 每个运行时 JS 文件在 `modules.json` 中登记一次，路径相对 `src/`，使用正斜杠。构建依次拼接 `simulation` 和 `client`。路线测试只加载 `simulation`，再追加 `tests/walkcheck-routes.js`。面板、声音等依赖真实浏览器的功能放进 `client`。
- 所有游戏脚本共用一个经典脚本作用域，文件边界不隔离变量。顶层执行的代码依赖前面的初始化顺序，`core/main.js` 保持最后。新功能可用闭包收纳私有状态，注意保留 HTML 事件处理器引用的函数名。`life/mission-board.js` 提供 `journal`，并扩展 `taskMenu`。
- `build.py` 按唯一标记注入内容。修改页面时检查 `/*LIB*/`、`/*GAME*/`、`</style>` 及头尾模板。配乐和缓存版本分别使用 `__CAMPUS_SONG__`、`__REV__`。新增资源要兼顾独立 HTML 和网站，避免只在开发目录能找到的路径。
- `vendor/three/` 存放原始发行文件及许可。升级时同时检查浏览器的全局 `THREE`、Node 测试的 `require` 和内嵌许可。
- 立绘文件名顺序对应 `build.py` 的 `PORTRAITS` 和 `src/ui/portrait.js` 的占位符。普通同学在图集加载前使用 SVG，大哥使用单独缓存的游戏照片。仓库和发布包只保留角色画面，勿提交原始聊天截图或姓名。

## 容易遗漏的联动

- **建筑与通行**　地图中东为 +X，北为 −Z。复用 `worldX/worldZ` 和 `localX/localZ`。调整楼梯、门口、架空层或连廊时，同时核对模型、碰撞、层高、地图目标和往返路线。用例放在 `tests/walkcheck-routes.js`，覆盖实际步行和上下楼。
- **课表与存档**　复用 `getItem`、`putItem` 的 `yj-game-` 前缀。变更数据格式要兼容缺字段的旧记录。测试年级切换、示例与自定课表切换、刷新恢复，以及任务地点是否同步。把用户输入插入 HTML 前用 `esc` 转义。
- **离线与更新**　网站的两个脚本按顺序使用 `defer`，独立版仍内嵌所有资源。构建时按内容生成脚本地址、完整性校验值和缓存清单 `__MANIFEST__`，安装时一次缓存同版本的首页、脚本和图标。Cloudflare Pages 会重定向 `/index.html`，清单中使用目录地址 `./`。不要在发布后改写这些文件。测试时检查首次慢加载、配乐不可用、缓存完成后首页下载卡住、断网刷新及恢复联网后的版本更新。

- **到场互动**　新增活动使用 `walkGuide.to(place, level, room, title, label, act, extras)`，走到指定位置后执行 `act`。操场等室外目标用 0 层，楼内走廊用 0 号房。选活动时保留原地坐标。四时段活动在 `src/activities/agenda.js`，步行测试会加载 `tests/agenda.js` 和 `tests/classmates.js`。

## 验证和交付

```sh
python game-source/build.py
node tests/check-build.cjs
node tests/term.cjs
node tests/friends.cjs
node tests/roommates.cjs
node tests/encounter.cjs
node tests/checkpoint.cjs
node tests/invites.cjs
node tests/letters.cjs
node tests/broadcast.cjs
node tests/walkcheck.cjs
git diff --check
git diff --cached --check
```

- 构建使用 Python 标准库。Node 测试跳过实际 GPU 绘制。需要检查浏览器时运行 `python -m http.server 8000 --bind 127.0.0.1 --directory dist`，打开 [本地站点](http://127.0.0.1:8000/)。
- 按改动范围复测。电脑检查首次进入、锁定鼠标与释放、移动、地图、底部快捷键提示、`Tab` 收放手帐和 `V` 切换视角。对话要覆盖逐句推进、跳到选择、返回后的画面及存档恢复。手机横屏检查视角按钮、摇杆与跑步同时操作、转向灵敏度和竖屏暂停。修改打包逻辑时另用 `file://` 打开独立版。纯目录重构可对比前后产物的 SHA-256。
- `.github/workflows/check.yml` 在私有仓库执行构建和检查。Pages 使用 `python3 game-source/build.py` 并发布 `dist/`。更改入口时同步考虑工作流、README 和 Pages 后台设置。
- 推送或合并到 `main` 会触发生产部署。提交前核对暂存范围，排除密钥、收款信息、站点认领链接、个人资料和打包产物。交付时说明验证结果、尚未验证的环境及部署状态。
