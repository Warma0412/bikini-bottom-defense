# 比奇堡保卫战

《海绵宝宝》主题的中文横向塔防游戏。新版 Three.js Web 入口采用海底微缩场景、重制的 28 个角色模型、正交战术镜头与模型头像卡槽。保留 15 关冒险、16 位比奇堡居民、12 种海怪、全员挑战、逐关解锁和原有本地存档。Godot 4.7 工程保持独立。

## GitHub 发布

仓库已配置 GitHub Pages 工作流。创建一个空的 GitHub 仓库后，在本地执行：

```bash
git remote add origin https://github.com/<用户名>/<仓库名>.git
git push -u origin main
```

首次推送后，进入仓库的 `Settings > Pages`，将 `Source` 设置为 `GitHub Actions`。工作流会自动执行类型检查、ESLint、单元测试和 Vite 构建，通过后发布 `dist/`。

源码仓库不会包含以下本地或生成内容：

- `node_modules/`
- `dist/`
- `.godot/`
- `.trae/screenshots/`
- `.trae/skills/`
- `.env*`

GitHub Pages 只发布 Three.js Web 版；Godot 工程作为源码保留在同一仓库中。

## 运行 Three.js 3D 版

```bash
npm install
npm run dev
```

浏览器打开终端显示的本地地址。生产构建与验证：

```bash
npm run check
npm run lint
npm test
npm run build
```

运行浏览器回归需要本机 Chrome 和已启动的 Vite 服务：

```bash
GAME_URL=http://127.0.0.1:5175/ npm run test:browser
```

可以通过 `CHROME_PATH` 指定 Chrome 可执行文件。截图、像素检查和交互验收结果生成在 `.trae/screenshots/squad-update/`，测试使用独立浏览器上下文，不修改日常浏览器的存档。

## 运行 Godot 版

```bash
godot --path .
```

也可以在 Godot 编辑器中打开根目录的 `project.godot`，然后按 `F6` 或 `F5`。

## Web 版操作

- 点击顶部角色卡，再点击对应线路的沙地位置放置守卫；放置后自动恢复普通鼠标。
- 右键或 `Esc` 可取消当前角色选择或待确认的迁移。
- 鼠标移动经过战场内闪光的美味蟹堡即可自动收集。
- 出战居民最多 6 位，卡槽固定单排；数字键 `1` 至 `6` 对应当前阵容中的位置。
- 空格键暂停或继续游戏。
- 顶部快进按钮在一倍、两倍速度间切换；设置、迁移与暂停按钮常驻右上角，并带悬停提示。
- 点击“迁移居民”，再点击场上的居民和目标空格即可移动。迁移不扣蟹堡、不删除居民，并保留生命、攻击冷却和生产进度；已占用或未开放的格子不可迁入。
- 每关消灭三阶段全部敌人即可胜利并解锁新角色；菠萝屋生命归零则失败。
- 可用居民超过 6 位时先进入战前选阵，可查看本关海怪、增删阵容，再点击“开始防守”。居民较少的早期关卡自动携带全部已解锁居民。
- “居民挑战”允许从全部 16 位居民中任选最多 6 位，初始蟹堡为 3500；不会改变冒险解锁记录。重开保留原阵容，也可在暂停或结算界面重新选阵。
- 图鉴展示实际游戏模型和属性；挑战模式可查看全图鉴，冒险模式保留逐步发现机制。
- 设置可切换近景、标准、全景、柔光与音效；设置和图鉴打开时战斗自动冻结。
- 推荐桌面或手机横屏体验。竖屏仍保留完整 45 格战场和单排六槽，无需横向滚动卡槽。
- 路径保留五路九列，横向长度增加约 14%，各线路在屏幕上保持水平；场上居民朝右并向玩家偏转 30°，部署和迁移预览同步。子弹仍从模型发射点沿本行向右移动，卡槽及图鉴保留正面肖像。

## Web 版结构

- `src/three/models.ts`：居民、海怪与美味蟹堡建模。
- `src/three/sculpt.ts`：圆角、轮廓挤出、曲线造型与材质合并。
- `src/three/motion.ts`：手臂、腿、触须和道具的程序化关节动画，以及模型发射点。
- `src/three/environment.ts`：菠萝屋、石像屋、珊瑚与五路场地。
- `src/three/ThreeGame.ts`：战斗、输入、镜头、资源、进度与存档。
- `src/three/effects.ts`：420 个粒子与 64 个信号的固定容量特效池。
- `src/three/ModelPortrait.tsx`：缓存的模型头像，多个卡槽共享一次渲染结果。
- `src/tests/Remaster.test.ts`：模型、战斗、存档和粒子生命周期回归。
- `tools/verify-remaster.mjs`：首关实战、六人挑战、选阵、迁移、图鉴与桌面/手机四种视口验收。

美术采用简化程序化模型与分组关节动作，没有蒙皮骨骼或外部 GLTF 文件。动作覆盖呼吸、摆臂、挥拳、指挥棒、套索、触须、生产反馈、受击和迁移跳步。阴影、材质和模型轮廓在关闭柔光后仍正常可见；开发环境的 `window.__bikini.inspect()` 提供只读运行诊断，生产构建不导出此入口。性能记录为绘制次数、三角形数和资源数量，并非 GPU 帧耗时。

## Godot 验证

```bash
godot --headless --path . --editor --quit
godot --headless --path . --script godot/tests/test_game.gd
```

重新生成全部 SVG 美术：

```bash
godot --headless --path . --script godot/tools/generate_art_assets.gd
```

## 美术资源

- 比奇堡居民：`godot/assets/generated/defenders/`
- 敌人角色：`godot/assets/generated/enemies/`
- UI：`godot/assets/generated/ui/`
- 资源清单：`godot/assets/generated/manifest.json`
- 美术与角色设计：`.trae/documents/美术资源与角色设计.md`
- 战役与图鉴设计：`.trae/documents/15关战役与图鉴设计.md`

Three.js 3D 版入口位于 `src/App.tsx`，场景、战斗与程序化角色模型位于 `src/three/`。Godot 原生版位于 `godot/`，主场景由根目录的 `project.godot` 启动。

本项目为非商业玩法演示，角色视觉由代码原创绘制，不包含官方图片、音频或视频素材。

详细版权与代码授权状态见 [NOTICE.md](NOTICE.md)。当前项目未附加开源许可证，默认保留全部权利。
