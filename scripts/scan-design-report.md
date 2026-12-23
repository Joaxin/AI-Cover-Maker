# 设计感量化扫描报告

> 历史快照（2026-10-25 由 `scripts/scan-design.mjs` 生成，当时 177 个模板文件）；模板库已扩至 424 个，本报告数字不再代表现状，重跑脚本会覆盖本文件。

模板文件数：177　元素总数(含模板根)：8449　文本元素：3998
画布基准：1000×1000（注：9:16 等纵向模板 bottom margin 阈值未修正，可能少量误报，需人工复核）

## A. 字体栈漂移（同名别名 → 不同字体栈）
- **SERIF**：5 种栈
    - `Didot, Georgia, "Times New Roman", serif`  ×4 文件
    - `Georgia, "Times New Roman", serif`  ×2 文件
    - `Didot, Bodoni MT, Georgia, serif`  ×4 文件
    - `Georgia, Didot, serif`  ×1 文件
    - `Didot, "Bodoni MT", Georgia, serif`  ×1 文件
- **KAITI**：3 种栈
    - `STKaiti, KaiTi, serif`  ×2 文件
    - `STKaiti, KaiTi, "Kaiti SC", serif`  ×4 文件
    - `STKaiti, KaiTi, "PingFang SC", serif`  ×1 文件
- **IMPACT**：3 种栈
    - `Impact, "Arial Black", sans-serif`  ×5 文件
    - `Impact, Haettenschweiler, "Arial Black", sans-serif`  ×1 文件
    - `Impact, "Arial Black", Haettenschweiler, sans-serif`  ×1 文件
- **MONO**：2 种栈
    - `Consolas, Menlo, "Courier New", monospace`  ×14 文件
    - `SFMono-Regular, Consolas, "Courier New", monospace`  ×1 文件

## B. 写死 hex（绕过 colors token）
- 全库 `color:'#...'` 共 89 处；`color:{$t}` token 用法 172 处。
- 写死 hex 最多的文件（Top15）：
    - chinese\chinese-exhibit.ts：8
    - magazine\magazine-extra.ts：8
    - sport\sport.ts：7
    - acg\acg-extra.ts：5
    - handdrawn\handdrawn-extra.ts：5
    - tech\hy-iso-platform.ts：5
    - pixel\pixel-extra.ts：4
    - acg\acg-manga-panel.ts：3
    - cute\cute-extra.ts：3
    - cyberpunk\cyberpunk-extra.ts：3
    - handdrawn\handdrawn-extra2.ts：3
    - simple\simple-extra.ts：3
    - chinese\chinese-huizhu.ts：2
    - course\course.ts：2
    - food\hy-food-flat.ts：2

## B2. hex 写死复核结论（2026-10-24，`scripts/analyze-hex.mjs` 量化 + 逐文件上下文复核）
> 初稿把 89 处一律视为缺陷；实际绝大多数属合法设计，不应迁移。

- 按颜色值分类：
    - 白/近白（`#fff` 等）：**58（65%）** —— 彩色印/块上的反差白字、白描边/白相框（刻意固定对比色）。
    - 黑/近黑（`#111` 等）：**13（15%）** —— 浅底上的反差黑字、黑描边。
    - 彩色：**18（20%）** —— 仅 3 处精确命中本模板既有 token（且语义为"彩色徽标镂空字"，改挂 token 反错）；15 处为装饰/结构性色（木框 `#7a5230`、咖啡圈 `#a16207`、游戏 UI 黄 `#fde047`/红 `#ef4444`、科幻灰 `#94a3b8` 等），无主题语义。
- 按元素类型：text 38、shape 9、image 1、其余在 thumbnail 串/嵌套里（非元素 color）。
- **关键**：89 处中 **80%（71/89）是白/黑固定对比色**——彩色底本身已走 `colors.x`，反差文字写死白/黑是正确做法；改挂 `colors.paper` 会糊掉红印白字。
- **处置**：P1「全量 hex→token」**不执行**；存量 89 处保持原样。规范层（新模板语义主题色必须走 token）靠 `hy-template-spec.md` 约束子代理。详见清单「二（续）」。

## D. 边距不一致（同一模板内文本左边界跨度 > 90px，版心不齐）
- 命中 148 个文件（节选前 20）：
    - academic\academic.ts  左边界跨度 1290px（最小 60 → 最大 1350）
    - academic\hy-specimen-journal.ts  左边界跨度 620px（最小 140 → 最大 760）
    - acg\acg-anime-title-card.ts  左边界跨度 1380px（最小 200 → 最大 1580）
    - acg\acg-extra.ts  左边界跨度 1504px（最小 26 → 最大 1530）
    - acg\acg-kawaii-pastel.ts  左边界跨度 846px（最小 120 → 最大 966）
    - acg\acg-manga-panel.ts  左边界跨度 860px（最小 60 → 最大 920）
    - acg\hy-anime-sky.ts  左边界跨度 630px（最小 60 → 最大 690）
    - art\art-exhibit.ts  左边界跨度 1280px（最小 40 → 最大 1320）
    - art\art-extra.ts  左边界跨度 788px（最小 62 → 最大 850）
    - art\cm-fractal.ts  左边界跨度 1440px（最小 120 → 最大 1560）
    - art\cm-op-art.ts  左边界跨度 1440px（最小 120 → 最大 1560）
    - art\cm-origami.ts  左边界跨度 1380px（最小 120 → 最大 1500）
    - art\cm-stained-glass.ts  左边界跨度 1440px（最小 120 → 最大 1560）
    - art\hy-03-chrome-liquid.ts  左边界跨度 716px（最小 88 → 最大 804）
    - art\hy-04-riso-overprint.ts  左边界跨度 750px（最小 88 → 最大 838）
    - art\hy-halftone-pop.ts  左边界跨度 750px（最小 70 → 最大 820）
    - art\hy-memphis-pop.ts  左边界跨度 640px（最小 50 → 最大 690）
    - art\hy-paper-layers.ts  左边界跨度 530px（最小 90 → 最大 620）
    - art\hy4-paper-relief.ts  左边界跨度 650px（最小 120 → 最大 770）
    - art\hy4-watercolor.ts  左边界跨度 620px（最小 120 → 最大 740）

## D2. 文本贴边（文本元素越出安全边距 56，按文件推断画布）
- 候选 201 处（节选前 25，需人工复核是否为有意出血/竖排）：
    - academic\academic.ts :: fb-f3  x=1180 right=1880 (画布W≈1920)
    - acg\acg-extra.ts :: sj-side  x=26 right=376 (画布W≈1920)
    - acg\acg-manga-panel.ts :: mp-vtext  x=920 right=954 (画布W≈1000)
    - art\art-exhibit.ts :: gw-dim-t  x=40 right=340 (画布W≈1920)
    - art\cm-stained-glass.ts :: cm-sg-decor  x=1140 right=1880 (画布W≈1920)
    - art\hy-memphis-pop.ts :: mp-title  x=50 right=1030 (画布W≈1100)
    - art\hy4-paper-relief.ts :: hy4-pr-hy  x=770 right=1070 (画布W≈1080)
    - art\trend-collage-tear.ts :: cc-list  x=640 right=1040 (画布W≈1080)
    - business\business-dataviz.ts :: bd-kicker  x=40 right=940 (画布W≈1920)
    - business\business-dataviz.ts :: bd-title  x=40 right=1240 (画布W≈1920)
    - business\business-dataviz.ts :: bd-live-t  x=1560 right=1880 (画布W≈1920)
    - business\business-dataviz.ts :: bd-foot-l  x=40 right=940 (画布W≈1920)
    - business\business-dataviz.ts :: bd-foot-r  x=1380 right=1880 (画布W≈1920)
    - business\business.ts :: summit-label  x=50 right=450 (画布W≈1080)
    - course\course.ts :: co-title  x=520 right=1820 (画布W≈1860)
    - course\course.ts :: ce-band-t  x=0 right=1080 (画布W≈1860)
    - cute\cute-extra.ts :: md-badge-t  x=1676 right=1866 (画布W≈1920)
    - cyberpunk\cyberpunk-extra.ts :: kana-l  x=44 right=254 (画布W≈1040)
    - cyberpunk\cyberpunk-extra.ts :: title-main  x=40 right=960 (画布W≈1040)
    - emotional\emotional-letter.ts :: body  x=160 right=840 (画布W≈890)
    - emotional\emotional-letter.ts :: sign  x=460 right=840 (画布W≈890)
    - emotional\emotional-letter.ts :: stamp-char  x=740 right=850 (画布W≈890)
    - festival\festival.ts :: ny-brand  x=1220 right=1740 (画布W≈1770)
    - game\hy-game-extra.ts :: gi-badge-t  x=1700 right=1880 (画布W≈1920)
    - game\hy-game-extra.ts :: gi-note  x=1560 right=1880 (画布W≈1920)

## D3. 边距/贴边指标的复核结论（2026-10-25 修正）
> D / D2 的"跨度>90px""贴边 201 处"是**粗糙代理指标**，已被真实体检推翻。

用子代理实际跑的 `.workbuddy/audit-one.mts` 全库 ~424 模板验证：
- `TEXT-CLIPPED`（文字出血画布，Sev3）：**0** —— 初稿 201 贴边候选 100% 是居中/右对齐/竖排误报。
- `ALIGN-DRIFT`（左对齐 x 参差）：**1**（`hp-pop`，70 vs 80，差 10px，Sev1）。
- `UNBALANCED`：**0**；`TIGHT-MARGIN`：111，但值多为 `左0/右0` 或**负值**，属刻意满版出血的装饰/背景元素，非文字拥挤。
- 栅格/边距/配色纪律早已写在 `hy-template-spec.md` 第六节，并由 `audit-one.mts` 对**新模板**逐文件卡关。
- **处置**：D / D2 不再作为整改依据；存量模板不回溯机械规范化。详见清单「三（续）」。

## E. 低透明度大字——幽灵/装饰字（op<0.12，多为有意背景字，仅供参考）
- 候选 40 处（节选前 15）：
    - academic\academic.ts :: bc-ghost  fs=420 op=0.06
    - art\cm-fractal.ts :: cm-fr-decor  fs=300 op=0.05
    - art\cm-op-art.ts :: cm-oa-decor  fs=300 op=0.05
    - art\cm-origami.ts :: cm-og-decor  fs=300 op=0.05
    - art\cm-stained-glass.ts :: cm-sg-decor  fs=280 op=0.05
    - art\hy-04-riso-overprint.ts :: riso-bigmark  fs=420 op=0.07
    - art\hy-paper-layers.ts :: pl-num  fs=220 op=0.06
    - art\st-holo-prism.ts :: st-hp-light-decor  fs=220 op=0.07
    - cyberpunk\cyberpunk-hud.ts :: gr-bg-num  fs=240 op=0.06
    - emotional\cm-caustic-light.ts :: cm-cl-decor  fs=320 op=0.05
    - emotional\emotional-story-9x16.ts :: chapter-ghost  fs=340 op=0.07
    - emotional\hy-10-duotone.ts :: dt-watermark  fs=200 op=0.08
    - film\film-covers.ts :: fl-ghost  fs=680 op=0.05
    - film\hy-08-cinematic-bar.ts :: hy-ghost-mark  fs=116 op=0.06
    - finance\finance-cards.ts :: tc-ghost  fs=420 op=0.055

## E2. 低透明度大字——临界（fs≥34 且 0.12≤op≤0.5，主信息可能偏虚，重点复核）
- 候选 55 处（节选前 25）：
    - academic\academic.ts :: jc-feat-quote  fs=150 op=0.3
    - acg\acg-extra.ts :: sl-ep  fs=34 op=0.22
    - art\art-extra.ts :: bg-num  fs=170 op=0.12
    - art\hy-03-chrome-liquid.ts :: chrome-title-ghost  fs=164 op=0.2
    - art\hy-halftone-pop.ts :: hp-pop-echo  fs=300 op=0.16
    - chinese\chinese-exhibit.ts :: cz-side-l  fs=44 op=0.5
    - chinese\chinese-exhibit.ts :: cz-side-r  fs=44 op=0.5
    - cute\cute-extra.ts :: sk-z2  fs=62 op=0.5
    - cyberpunk\cyberpunk.ts :: title-halo  fs=88 op=0.45
    - cyberpunk\hy-neon-night.ts :: nn-ghost  fs=150 op=0.4
    - film\film-covers.ts :: qt-mark  fs=260 op=0.22
    - film\film-covers.ts :: qt-mark2  fs=260 op=0.22
    - film\hy-cinematic-wide.ts :: hy-scope-watermark  fs=96 op=0.13
    - finance\finance-cards.ts :: wr-note  fs=36 op=0.3
    - game\game-covers.ts :: gr-rank-ghost  fs=190 op=0.28
    - game\game-covers.ts :: es-title-ghost  fs=190 op=0.35
    - game\game-covers.ts :: es-crowd  fs=44 op=0.14
    - game\game-covers.ts :: es-crowd2  fs=44 op=0.12
    - handdrawn\handdrawn.ts :: sketch-title-echo  fs=64 op=0.22
    - handdrawn\handdrawn.ts :: ms-ghost-title  fs=96 op=0.24
    - handdrawn\trend-zine-photocopy.ts :: zp-head-ghost  fs=132 op=0.22
    - health\health-cards.ts :: rg-x1  fs=56 op=0.5
    - health\health-cards.ts :: rg-x2  fs=56 op=0.5
    - knowledge\knowledge-dataviz.ts :: dl-s1-title  fs=40 op=0.42
    - magazine\hy-02-editorial-serif.ts :: ed-decor-07  fs=130 op=0.22

## F. 文字单行溢出风险（估算宽度 > 盒宽×1.12，已跳过竖排窄列/转义/短串）
- 候选 24 处（节选前 25，需人工复核是否应换行/加宽）：
    - academic\academic.ts :: pf-abs-body  fs=26 est=2328>w=900  "我们提出一种全新的网络架构 Transfor"
    - chinese\chinese-exhibit.ts :: br-body  fs=27 est=1463>w=640  "惟十又一月，秦公作其皇且（祖）公，鼎（禀）不"
    - course\course.ts :: sy-apply  fs=26 est=357>w=164  "3 月 8 日开营 · 仅剩 12 席"
    - course\course.ts :: ec-plan  fs=26 est=892>w=470  "今日三件事　①  数学真题 1 套　②  英"
    - emotional\emotional-music.ts :: fl-tier3  fs=23 est=1368>w=860  "刺猬 / 木玛 / 海朋森 / 生命之饼 /"
    - emotional\emotional-music.ts :: tour-note  fs=25 est=824>w=620  "六城剧场巡演 · 全席位对号入座 · 演出时"
    - handdrawn\handdrawn-extra.ts :: note  fs=40 est=650>w=560  "本质：曲线在某一点的“瞬时变化率”。"
    - handdrawn\handdrawn-extra2.ts :: bar-labels  fs=26 est=641>w=560  "W1            W2      "
    - knowledge\science.ts :: t1-desc  fs=22 est=289>w=234  "系统所含的总能量，单位焦耳。"
    - knowledge\science.ts :: t2-desc  fs=22 est=289>w=234  "物体所含物质的量，单位千克。"
    - knowledge\science.ts :: t3-desc  fs=22 est=339>w=234  "约 9×10¹⁶ m²/s²，放大质量巨能。"
    - knowledge\science.ts :: note  fs=26 est=974>w=840  "一点点质量，乘以极大的 c²，就能释放出惊人"
    - minimal\minimal-extra.ts :: desc  fs=22 est=612>w=460  "HALFTONE — 用最少的墨，排最密的秩"
    - minimal\minimal.ts :: sub-text  fs=24 est=941>w=780  "Simplicity is about su"
    - parenting\parenting-cards.ts :: mc-batt-s  fs=24 est=411>w=296  "充电方式：他睡着以后，我自己也睡着了"
    - pixel\pixel-extra.ts :: keys  fs=22 est=391>w=260  "R 排序 · SELECT 丢弃 · STA"
    - retro\retro-extra.ts :: lead  fs=21 est=1324>w=620  "本报讯：当快进成为习惯，越来越多人选择倒带。"
    - retro\retro-extra.ts :: arc-letter-  fs=36 est=181>w=44  "PROVISION"
    - simple\simple-extra.ts :: nb-c1-body  fs=24 est=822>w=520  "把碎片时间折进书页里，到站时刚好读完一章。地"
    - simple\simple-extra.ts :: nb-c2-body  fs=24 est=921>w=520  "桌上只留一盏灯、一台电脑。第三天开始，找东西"
    - simple\simple-extra.ts :: nb-c3-body  fs=24 est=852>w=520  "米、蛋、一把青菜。菜单越短，采购越轻，剩菜越"
    - simple\simple.ts :: title  fs=64 est=968>w=680  "Design for Everyday Cl"
    - simple\simple.ts :: footer-note  fs=26 est=1019>w=680  "Building digital produ"
    - tech\tech-extra.ts :: desc  fs=21 est=724>w=644  "弥光在玻璃上流动，信息在克制中显形。2026"

## G. 多行文本缺 lineHeight（行距不一致风险）
- 候选 3 处（节选前 20）：
    - art\hy-04-riso-overprint.ts :: riso-title-ghost
    - art\hy-04-riso-overprint.ts :: riso-title
    - handdrawn\handdrawn.ts :: sb-side-note
