# 封面工厂 · AI Cover Maker

**一句话：给长期出封面的人用的本地工具——431 个现成模板，改文案、换图、换色、切比例，几分钟出一张；设计本身是一份人能读、AI 能改的 JSON。**

*In one line: a local-first cover maker with 431 ready templates — swap the text, image, colors and ratio, export in minutes; every design is a plain JSON file that both humans and AI can read and edit.*

> The design should be portable, inspectable, editable, and understandable by both humans and AI.

这就是个普通的小工具，没什么革命性的。它和同类工具不太一样的地方，大概这几处：

- **431 个模板、34 种分类**：B 站 / YouTube / 小红书 / 公众号 / 游戏 / 音乐 / 国风……不用从空白画布开始，挑一个改文案换图就行
- **零后端、全本地**：不用注册、不用 API key，模板、草稿、图片都在你自己机器上，断网照样编照样导
- **Design JSON 即设计文件**：不是打不开的二进制工程，是一份纯文本。粘给任意 AI 让它改，改完粘回来就能渲染——这是它最主要的一个想法
- **批量出图**：贴一张表一次导多张，也能复制图片到剪贴板，PNG / JPEG / WebP / HTML 导出，带全局水印
- **拖放和粘贴换图**：图片拖到坑位上就换，截图 Ctrl+V 直接贴；快捷键面板按 `?` 就出来

![预览 1](<imgs/img (1).jpg>)
![预览 2](<imgs/img (2).jpg>)
![预览 3](<imgs/img (3).jpg>)
![预览 4](<imgs/img (4).jpg>)

干活的路子是这样：

```
想法 / 参考图 → AI → 一段 JSON → 这个工具 → 你手动微调 → 导出 PNG
```

中间那层 JSON 是重点。设计不再是 PSD 那样一坨打不开的二进制工程文件，而是一份人能读、AI 能改、程序能渲染的纯文本。换配色、改文案、切比例，动的都是这份 JSON。

## 先跑起来

```bash
npm install
npm run dev
```

默认开在 http://localhost:3000，端口以 Vite 实际输出为准。打包用 `npm run build`：`prebuild` 先轮换 `dist` 备份，然后类型检查 + Vite 构建，末尾跑 `体检闸门`（模板高危告警会挡下构建）——出发布物归作者决定，见文末「给维护者」。

不触构建的日常验证：

```bash
npm run typecheck   # vue-tsc 全量类型检查
npm test            # node:test 单元测试（tests/）
npm run 体检模板     # 内置模板体检（只报告，不改文件）
```

push / PR 时 CI（`.github/workflows/ci.yml`）跑 `typecheck` + `test`，不跑 build、不部署。

技术栈：Vue 3 + TypeScript + Vite。

## 这东西主要解决什么事

给长期用同一套风格出封面的人用的——B 站视频封面、YouTube 头图、公众号/小红书配图这类。

版式、配色、装饰先固化成一个模板，之后每期只改文案、换张图、点一下预设换色，再按平台切个比例导出。不用每次开设计软件重新排版。

模板库、配色 token、比例适配、「另存为我的模板」这些功能，都是被这个用法倒逼出来的。

## Design JSON

一个封面 = 一块画布 + 若干元素。

```
Canvas
├── Text
├── Image
├── Shape
└── ...
```

每个元素自己记着位置、尺寸、旋转、层级，以及类型专属的属性。图片靠 `src` 引路径，不往 JSON 里塞 base64——这样换图不用动版式。

下面这份可以直接粘进工具的「导入」框，能过结构校验：

```json
{
  "schemaVersion": 1,
  "id": "summer-sale-demo",
  "name": "夏日促销示例",
  "category": "sale",
  "canvas": {
    "defaultWidth": 1080,
    "defaultHeight": 1350
  },
  "elements": [
    {
      "id": "photo",
      "type": "image",
      "src": "assets/product.jpg",
      "x": 100,
      "y": 200,
      "width": 880,
      "height": 600
    },
    {
      "id": "title",
      "type": "text",
      "content": "SUMMER SALE",
      "x": 120,
      "y": 100,
      "width": 840,
      "height": 120,
      "fontSize": 80,
      "fontWeight": 700
    }
  ]
}
```

导入闸门会逐条查这几个字段：顶层 `id` / `name` / `category` 必填；画布尺寸写在 `canvas.defaultWidth` / `defaultHeight`（不是 `width` / `height`；也可以只给 `virtualWidth` / `virtualHeight`，缺的那对导入时自动补齐）；每个元素也要有唯一 `id`，且 `x` / `y` / `width` / `height` 四个几何字段必填。缺一个就挡回来，而且一次性把问题全列给你，不挤牙膏。

`schemaVersion` 当前是 `1`：可以不写（按旧版输入处理，导入时自动补上版本戳和缺失的画布尺寸 / `thumbnail`）；写了就必须是正整数，高于当前版本会被明确拒绝，不会假装能读。

`category` 得取内置那 34 个分类 id 之一，比如 `sale` / `game` / `music`。

完整模板比上面这份还能再多几个字段：

- `tokens`：配色和字体变量，只有 `colors` / `fonts` 两组；每个 token 必须写 `{ "default": "…", "options": ["…"] }`（`options` 是字符串数组，配色/字体选择器会遍历它，不能省），元素里用 `{ "$t": "colors.primary" }` 引用——引用必须真实存在，且引用对象只能有 `$t` 一个键
- `presets`：一键换色方案，数组，每项 `{ "name": "…", "colors": { "primary": "#…" } }`
- `animation`：写在单个元素上（不是顶层字段），`{ "name": "fadeInUp", "duration": 600 }`，名字取内置的 24 种关键帧之一
- `$random`：随机描述符（实验性，少数模板在用，同一模板每期自动微调版式）。它不是顶层字段，而是包在某个属性值上：`{ "$random": { "type": "range", "min": -4, "max": 4 } }`；裸写 `{ "type": "range", … }` 不会被解析，导入闸门会直接报错并给出正确写法
- `anchor`：九宫格定位基准。缺省和显式写 `'top-left'` 完全同义，内置模板一般不写，主要切比例时用得上

**编组（`group`）**：一个装饰如果被拆成了好几个元素（条码条纹、齿孔、刻度、点阵、网格线），给它们打同一个 `group`，就能整组选中、拖动、删除。按约定 `group` 只打在纯装饰上。没写也行——运行时按 id 前缀兜底：同一前缀的纯装饰元素（`shape` / `image` / `overlay`、不可编辑、未锁定）满 3 个自动成组；显式写了 `group` 的则永远生效，哪怕只有 2 个成员。

契约的单一真源在 `src/types/types.ts`（分类 / 锚点 / 动画等枚举常量），导入校验 `src/utils/templateIO.ts` 直接引用同一份定义，类型与校验不会各说各话。Schema 还在随着开发继续补。

## 功能

**模板和批量出图**

- 内置 431 个模板、34 种风格分类（视频封面 / 游戏 / 音乐 / ACG / 科技 / 运动 / 旅行 / 国风……），分类视图 + 过滤 + 全文搜索，常用的收藏置顶，不想要的也能隐藏
- 配图全在本地（`public/images/photo`），断网照样编、照样导
- 配色 token + 预设方案：版式不动，一键整套换色；自己存的「我的变体」记在本机，刷新不丢
- 字体 token；$random 随机描述符（实验性）
- 内置 6 款 OFL 中文字体（思源黑/思源宋/得意黑/霞鹜文楷/站酷快乐体/马善政，子集 woff2 在 `public/fonts/`、许可证原文在 `public/fonts/LICENSES/`），按需懒加载，跨设备一致；子集外生僻字自动回退系统字体
- 元素动画，20+ 种关键帧，预览/暂停可控
- 比例切换：1:1 / 4:3 / 3:4 / 4:5 / 16:9 / 9:16 / 自定义，配三种适配算法（同色扩展 / 对等裁切含保边锚点 / 等距缩放）。满幅背景和贴边装饰自动跟铺，越界内容有幽灵预览。另有「平台尺寸」一键套小红书 / B站 / 抖音 / 公众号的标准像素
- 「另存为我的模板」：把当前画面连同你的改动一起烘焙成本地模板，之后还能换色换字体。编辑过程自动暂存进按模板分格的草稿箱，刷新后能点名恢复
- 批量出图：贴一张表（一行一条封面，Tab 分列），按文案槽顺序自动填词，一次导 N 张 PNG。表格存本机，下次打开接着改。跑完逐行报账——哪行文字撑破了盒子、哪行导出失败、还有几个坑位没换图
- JSON 导入 / 导出（源模板和烘焙版都有）
- 导出格式齐全：PNG / JPEG / WebP / HTML（单文件自包含），还能一键「复制图片」直接粘进聊天和文档
- 全局水印：文字、位置、透明度、字号一次配好，单张、批量、复制、HTML 导出全都带上
- 尺寸场景预设：公众号封面 21:9、小红书竖版 3:4、B 站封面 16:9、博客 / OG 1200×630、GitHub 1280×640 等，选场景不用记像素

**编辑器**

- Text / Image / Shape / Overlay 四类元素
- 「文案」页签：把画面里所有文本按阅读顺序摊成一张填词表，Tab / Shift+Tab 在框之间首尾环绕，逐条改完就出图；单条能一键还原，输入框跟着内容自动变高。右侧面板默认开这一页（点画布元素会自动跳「元素」页签）
- 「换成图片」：模板里「这里放主子的脸」这类图片坑位提示语，一键换成同形状同尺寸的图片框，再上传或从素材库灌图，Ctrl+Z 退回文字
- 移动、缩放、旋转、多选、对齐、图层顺序、锁定
- 选中就展开 Transform；顶上「微调:」步长（1/2/5/10px）加四向按钮，不用记方向键
- 形状属性卡：线条 / 色块 / 圆形能直接改填充色、粗细、圆角、不透明度；1~4px 的细线会自动扩大点选热区
- Duplicate / Copy / Paste、Undo / Redo、快捷键总览（+/-/0/1 缩放、/ 直达搜索、Esc 逐级退出）
- 导出聪明化：改过文案后，导出文件名自动取改过的标题前 10 字（跟批量同口径）；导出前有体检，会点名「还没换图的坑位 / 溢出盒子的文字」，只提醒不拦
- 图片替换（本地上传 + 内置 SVG 编辑器）、标尺和参考线、网格（都不进导出）
- 画布缩放和导出倍率（1x/2x/3x）是分开的。缩放只影响你看到的，不影响实际设计尺寸和导出尺寸
- 全屏专注模式（. 键切换）；按 `?` 打开快捷键面板，全部快捷键一屏看完
- 拖放 / 粘贴换图：图片拖到坑位上高亮替换，拖到空白处新增；Ctrl+V 粘贴截图按选中状态替换或新增
- 阴影滑杆：偏移、模糊、颜色、透明度拖着调，实时预览；最近用过的颜色和字体自动记在选择器顶部

**图片和模板的备份**

- 开发模式下上传的本地图，dev 服务器会直接落盘进 `public/images/<分类>/`；外链图也能「存入」转成本地
- 「我的模板」能单张或整库导出 JSON，也能从文件导入恢复，清了浏览器数据照样找得回

## AI 怎么用

工具里不内置任何 AI 接口，也不需要 API key。所有 AI 活走剪贴板：工具把该说的话写好 → 你粘给任意一个 AI（Claude / ChatGPT / Gemini / 本地模型，谁顺手用谁）→ 把返回的 JSON 粘回导入框。模型随便换，工具不绑任何服务。

目前跑通的几段：

**复刻同款**：右栏「AI 复刻同款」把当前模板打包成一段带硬性约束的提示词（改什么、不许动什么，写死在里面），一键复制；AI 返回的新 JSON 直接进导入闸门。模板里的大图（内联 SVG / data URI）会先折成 `{{IMG:元素id}}` 占位符再发出去，回来时按占位符回灌原图——不然几十 KB 的 base64 扔给模型，大概率抄坏。

**场景生成 / 批量变体**：描述一个主题，让 AI 按契约产出整套模板，或者一次产出一批 JSON 数组、整批存进「我的模板」。

**导入闸门**：所有进来的 JSON 先过结构校验，问题一次性列全再放行，不会画一半崩掉。提示词和校验共用同一份契约定义，两边不会漂移。

还没打磨好的是 `图片 → Design JSON` 这一段：把一张喜欢的封面截图丢给视觉模型、让它吐符合 Schema 的 JSON，今天就能试，但还原度看模型。`image-to-json/skills/image-to-JSON-skills.md` 那份字段规范可以整份复制进对话。

想让 AI 产出的封面不简陋，把 [`image-to-json/ai-prompt-guide.md`](image-to-json/ai-prompt-guide.md) 一起给它：视觉主体与 SVG 插画规范、正反例对照、反 AI 味清单、交付前自检都在里面。工具内复制的提示词已内嵌其中关键的规则包（版式/视觉主体/配色/文案/反 AI 味），右栏「AI 复刻同款」还有「画视觉主体」一键 chip。

## 一些没打算做的

账号、云端同步、协作、内置 AI 接口——都跟「零后端、全本地、JSON 即设计」这个前提冲突，短期内不会出现在这个仓库里。

数据想带走？「我的模板」支持整库导出成一个 JSON 文件，扔你自己网盘里就是备份。

## 项目状态

主场景那条链（模板库 → 换色换字 → 切比例 → 导出 / 批量 / 另存为我的模板）早就跑通了，当初写在 Roadmap 里的模板资产化和批量量产也都落了地。现在进入边用边磨的阶段：修交互毛刺、给模板库提质、把 AI 复刻链路的约束写得更准。

一条原则从头到尾没变：重点不是堆专业设计功能，而是让「固定风格出图」这条主干一直顺。

还在摸索的方向：

```
Image → Design JSON（还原度打磨）
Design JSON → Image
AI Editing
Design JSON Schema 版本化与兼容（已落地：当前 `schemaVersion: 1`，旧输入导入时迁移补齐）
AI Design Skills
```

- 动态封面：动画系统（20+ 关键帧）已经长在 Schema 里，但出口只有静态 PNG，动图 / 短视频封面的导出还没做
- 模板库继续按平台场景扩充，宁缺毋滥

历次改动的浏览器验收项记在本机 `docs/验收/待点验清单.md`。注意 `docs/` 已不入库，这份清单只在本地看得到。

## 类似产品

- **Recombyn** — https://github.com/recombyn/zuoge / https://recombyn.com/ — AI 操作一个设计编辑器
- **HyCanvas** — https://github.com/hyscaler/HyCanvas — 免费、可自托管、AI-native 的图形设计工具，无付费墙无水印 — https://hycanvas.com/
- **Tela** — https://github.com/heyimjames/tela — 本地优先的开源社媒/广告素材画布，可自托管，无账号无后端。React + Zustand + Tailwind

## English

**AI Cover Maker** is a local-first cover design tool that runs entirely in your browser. No backend, no account, no API key — your templates, drafts and images never leave your machine.

It is built for people who publish on a fixed visual style: Bilibili / YouTube thumbnails, WeChat and Xiaohongshu covers, blog and OG images. Pick one of the **431 built-in templates across 34 categories**, change the text, swap the image, switch a color preset, adapt the aspect ratio per platform, and export. You are not starting from a blank canvas every time.

The core idea is **Design JSON**: a cover is a plain-text JSON document (canvas + elements) that humans can read, AI can edit, and the tool can render. Paste a template into any AI assistant, ask for changes, paste the JSON back — the import gate validates everything and reports all problems at once. The tool ships with prompt packs (layout / visual subject / color / copy / anti-AI-slop rules) and an [AI prompt guide](image-to-json/ai-prompt-guide.md) so AI-generated covers come out with a real drawn visual subject instead of plain typography.

Highlights:

- 431 templates, 34 categories, full-text search, favorites, hide what you don't use
- Batch export: paste a table (one row per cover), get N PNGs, with per-row overflow reporting
- Export PNG / JPEG / WebP / self-contained HTML, or copy the image straight to your clipboard
- Global watermark, platform size presets (WeChat 21:9, Xiaohongshu 3:4, Bilibili 16:9, OG 1200×630, GitHub 1280×640…)
- Drag-and-drop and paste-to-replace images, shadow sliders, recent colors/fonts, `?` shortcut panel
- 6 open-licensed (OFL) Chinese fonts bundled as lazy-loaded subsets, consistent across devices
- Save any edited cover as your own template; drafts auto-save locally and survive refreshes

Quick start:

```bash
npm install
npm run dev   # http://localhost:3000
```

Tech stack: Vue 3 + TypeScript + Vite. No accounts, no cloud sync, no built-in AI calls — those conflict with the local-first, JSON-as-design premise. MIT licensed.

## 给维护者

> **执行者须知（产物 / 部署 / 提交）**：`dist/` 是构建产物，本地若有 `prebuilt/`（`dist/` 的预构建副本，已被 `.gitignore` 排除、不入库，仓库里没有它完全正常）同理；它们**比 `src/` 旧是常态**——不是缺陷、不是待办。不要为了「产物比源码旧」去跑 `npm run build`（它带 `prebuild` 轮换 dist 备份、末尾还会跑一次 `体检闸门`），也不要把它写进体检报告或交接建议；要出发布物作者会直接说，部署同样归作者。不触构建的验证用 `npm run 体检模板`、`npm run typecheck`、`npm test`。是否 `git commit` 由作者决定，执行者不代提交。同口径见 `../web-quotation-tool/AGENTS.md` 的「`dist/` 不用管」条（2026-11-14 作者定）。


## License

MIT。项目还在开发阶段。
