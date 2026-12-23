# 图片来源与授权

模板配图位于 `public/images/photo/`。2026-12-22 做了一轮配图重配：资产池内互换 20 处、
新补图 16 张、程序生成占位 6 张。文件名与引用路径保持不变（内容替换），
文件名中的尺寸后缀是历史槽位尺寸，不再等于文件实际像素；实际规格以文件本身为准
（新图按槽位 2× 裁切，源图不足 2× 时不放大；JPEG q70–82，未转 WebP 是为了
保持 `.jpg` 引用路径与导出兼容）。

## 2026-12-22 新补图（Wikimedia Commons，下载当日核授权）

选图只收 CC0 / Public domain / CC BY（避开 SA/NC/ND）；CC BY 需保留下表署名。

| 文件 | 来源（Commons 文件页） | 作者 | 授权 | 处理 |
|---|---|---|---|---|
| business-team-1920x1080.jpg | [Business people discussing in the cafe](https://commons.wikimedia.org/wiki/File:Business_people_discussing_in_the_cafe_(44876336845).jpg) | Rawpixel Ltd | CC BY 2.0 | 裁切至 1574×1667，JPEG q76 |
| concert-crowd-stage-1080x1240.jpg | [1-PXL 20250420 133023956](https://commons.wikimedia.org/wiki/File:1-PXL_20250420_133023956.jpg) | StarFraction | CC0 | 裁 2160×2480，q74 |
| night-alley-1080x1920.jpg | [Street in Amsterdam at night](https://commons.wikimedia.org/wiki/File:Street_in_Amsterdam_at_night.jpg) | JRCruciani | CC BY 4.0 | 裁 1738×3090，q70 |
| yoga-morning-window-1080x900.jpg | [Oceanside yoga (Unsplash)](https://commons.wikimedia.org/wiki/File:Oceanside_yoga_(Unsplash).jpg) | Matthew Kane | CC0 | 裁 2160×1720，q76 |
| baby-100days-680x680.jpg | [Momma's support your future (Unsplash)](https://commons.wikimedia.org/wiki/File:Momma%27s_support_your_future_(Unsplash).jpg) | Alex Pasarelu | CC0 | 裁 1280×1280，q82 |
| matcha-cake-620x400.jpg | [Millefeuilles de crêpe au matcha et au yuzu](https://commons.wikimedia.org/wiki/File:Millefeuilles_de_cr%C3%AApe_au_matcha_et_au_yuzu.jpg) | Alexandre Sirac | CC BY 4.0 | 裁 1240×800，q82 |
| boba-cup-340x340.jpg | [Pearl Milk Tea in Chun Shui Tang](https://commons.wikimedia.org/wiki/File:Pearl_Milk_Tea_in_Chun_Shui_Tang.jpg) | Battlesnake1 | CC0 | 裁 680×680，q82 |
| dessert-macaroon-900x620.jpg | [Pink colored macaron parisien, stacked](https://commons.wikimedia.org/wiki/File:Pink_colored_macaron_parisien_with_butter_cream_filling,_stacked.jpg) | zaimoku_woodpile | CC BY 2.0 | 裁 1800×1120，q82 |
| izakaya-plate-340x250.jpg | [Yakitoriplate2011jan](https://commons.wikimedia.org/wiki/File:Yakitoriplate2011jan.jpg) | Nesnad | CC BY 3.0 | 裁 640×480，q82 |
| spec-laptop-a-400x240.jpg | [Laptop in close-up (Unsplash)](https://commons.wikimedia.org/wiki/File:Laptop_in_close-up_(Unsplash).jpg) | seth schwiet | CC0 | 裁 400×240，q82 |
| spec-laptop-b-400x240.jpg | [Laptop and a mug (Unsplash)](https://commons.wikimedia.org/wiki/File:Laptop_and_a_mug_(Unsplash).jpg) | Ryan Riggins | CC0 | 裁 400×240，q82 |
| spec-laptop-c-400x240.jpg | [Laptop on wood (Unsplash)](https://commons.wikimedia.org/wiki/File:Laptop_on_wood_(Unsplash).jpg) | Markus Spiske | CC0 | 裁 400×240，q82 |
| bronze-vessel-plate-300x240.jpg | [Western Zhou Bronze Gui](https://commons.wikimedia.org/wiki/File:Western_Zhou_Bronze_Gui_-.jpg) | Gary Todd | CC0 | 裁 468×372，q82 |
| coral-reef-snorkel-day-1080x470.jpg | [Colorful underwater landscape of a coral reef](https://commons.wikimedia.org/wiki/File:Colorful_underwater_landscape_of_a_coral_reef.jpg) | Jim E Maragos / U.S. Fish and Wildlife Service | Public domain | 裁 2048×891，q74 |
| lake-mountain-postcard-940x560.jpg | [Morning mist on Stanley lake](https://commons.wikimedia.org/wiki/File:Morning_mist_on_Stanley_lake_morning_with_McGowan_reflection_-_Flickr_-_Knowles_Gallery.jpg) | Charles Knowles | CC BY 2.0 | 裁 1864×1040，q72 |
| summer-sea-440x280.jpg | [SeaDream II (Sex on the Beach…)](https://commons.wikimedia.org/wiki/File:SeaDream_II_(Sex_on_the_Beach_and_a_bowl_of_nuts).JPG) | Mattes | CC BY 2.0 de | 裁 880×460，q82 |

注：授权只覆盖摄影师版权，不覆盖画面中可识别人物与商标权利；选图已尽量避开品牌露出。

## 程序生成占位（自有，无第三方授权）

以下 6 张为代码生成的抽象占位，后续应替换为正式插画/头像：

- `anime-hero-560x780.jpg` 星海黄昏渐变占位（acg-key-visual，待正式主视觉插画）
- `anime-character-380x480.jpg` 角色设定抽象占位（acg-buster-sheet，待正式立绘）
- `shoujo-sketch-520x640.jpg` 粉色网点爱心占位（acg-shoujo-tone，待正式少女漫画插画）
- `scholar-a/b/c-200x200.jpg` 姓氏字 monogram 圆牌（周/吴/郑，取自分会场召集人姓氏；
  虚构讲者不配真人照片，避免肖像误导）

## 资产池内互换（2026-12-22）

以下槽位内容来自池内原有图片互换（按目标槽位宽高比重新裁切，不放大）：
neon-alley←DJ 调音台、daily-vlog←腊肠狗、summer-lake←夕阳草丛、desk-morning←蓝天积云、
gourmet-plate-dish←葡萄串、brief-commute←城市车流、tech-lab-server←钢结构穹顶、
finance-markets-floor←城市街道、gallery-abstract-canvas←航拍农田条纹、
gallery-label-two←层叠山峦、essay-window-tea-morning←森林读书女子、
pop-retro-portrait←腿靴特写、lumiere-cover←墨镜花田女子、film-still-quiet-morning←海上落日、
travel-portrait←黄昏松林、ridge-aerial-alpine←绿林溪谷、cinema-still-frame←黑白灯塔、
rainy-window-midnight-city←夜晚老街、news-city-report←夜晚大桥、desk-notes←咖啡馆窗边剪影。

## 存量图片（来源待核）

其余存量图片（gallery-label-one/three、japan-still-life、still-morning、summer-friends、
photo-1506905925346-*、photo-1522071820081-* 等）为此前已有资产，仓库内无来源记录，
EXIF 已剥离，来源待核；两张 `photo-<id>.jpg` 命名形似 Unsplash 图片 ID，可按 ID 回溯。
请勿在未核实前对外宣称其授权状态。

## 2026-12-23 WebP 双发（性能 Round2 #12）

模板引用已切到同名 `.v2.webp`（WebP q78，逐张取 min(jpg, webp)；
`lake-mountain-postcard-940x560.jpg` 的 webp 反而更大，仍引用 jpg）。
上表来源/授权/处理记录针对原 jpg，webp 为其转码副本，授权状态不变。
旧 `.jpg` 全部保留，兼容旧草稿中写死的 jpg 路径，不要删除。
逐张体积对照与缓存约定见 `docs/deployment-cache.md`。
