# 阳江一中 · 校园日记

规7. 创作的免费校园模拟游戏，支持电脑和手机横屏。游戏参考阳江市第一中学城南校区，部分建筑、室内和作息为模拟设计，非校方出品。

## 构建与运行

在仓库根目录运行。构建只使用 Python 标准库，通行测试使用 Node.js。已用 Python 3.12 与 Node.js 24 验证。

~~~sh
python game-source/build.py
node game-source/walkcheck.cjs
~~~

可用支持 WebGL 的浏览器直接打开 `outputs/阳江一中·校园日记.html`。要测试网站和离线缓存，可以在仓库根目录启动本地服务器。

~~~sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
~~~

访问 <http://127.0.0.1:8000/>。网站首次正常加载并完成缓存后，可以断网刷新测试。浏览器按站点保存设置和进度，变更地址后不会自动迁移。

| 位置 | 用途 |
| --- | --- |
| `game-source/` | 游戏模块、页面、样式、配乐及 Three.js。许可见 `three-license.txt` |
| `game-source/build.py` | 组装脚本，新增模块时按加载顺序更新 `MODULES` |
| `game-source/walkcheck.cjs` 和 `walkcheck-routes.js` | 检查楼层、连廊、台阶、步速与跳跃，跳过 GPU 绘制 |
| `game-source/campus-offline.js` | 浏览器离线缓存脚本，构建时填入版本号 |
| `dist/` | 网站发布目录，含首页、离线缓存脚本和图标 |
| `outputs/` | 可独立运行的 HTML 和静态网站部署 ZIP |

部署时只使用 `dist/` 中的三个文件，或解压 `outputs/校园日记·静态网站部署包.zip`。只读的 GitHub Actions 工作流在私有仓库运行构建和通行测试。构建产物、临时文件、托管配置和个人资料不纳入 Git。请勿将个人收款码、认领链接或密钥写入源码。

## 操作

电脑使用 WASD 走动，按住 Shift 跑步，空格跳跃，E 互动，M 打开地图，H 打开设置。手机横屏时用左侧摇杆走动，在右侧滑动转头。设置顶部可调整视角灵敏度，默认 100%，范围 40% 到 200%。
