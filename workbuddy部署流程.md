# AI Cover Maker 上架成网站 & 怎么发布（大白话版）

## 一、现在在哪能打开

这个工具已经发布成一个谁都能直接点的网站了，地址（带访问码，整段一起发才有效）：

> https://f5d4e5820d5c4084acdfbce481c3f814.app.workbuddy.host/?sharecode=S6CNGEXSM2

别人拿这个链接就能直接用，不用装软件、不用注册。这个链接就是 1024 大赛表单里要填的「作品体验链接」。

## 二、改完代码后，怎么让线上也更新

线上的内容不会自己变。你改了代码、想让别人看到新版，得重新发一次。流程就一句：

> 跟锦绣（我）说「把 AI Cover Maker 重新发布一下」或者直接说「发布为网站」。

我会做的：
1. 在本地把项目重新打包、上传、覆盖掉线上那个链接（**链接不变，只是里面的内容换成新的**）。
2. 发完顺手实测一下——确认根页面能开、入口脚本能加载，才交给你。

一句话记住：**只要动过代码，就得重新发；只改了想法不算。**

## 三、从零走一遍发布（备用 / 讲给别人听）

1. 你的项目得是个能在浏览器里跑的网页。咱们这个是 Vue3 + Vite 做的纯前端、零后端，正好符合条件（不需要数据库、不需要服务器）。
2. 让锦绣执行「发布为网站」——底层是 WorkBuddy 的 sites 能力，它会自动：看清项目结构 → 把源码上传（自动跳过 node_modules、.git、构建产物这些垃圾）→ 在它的沙箱里装依赖、构建 → 起一个对外端口 → 给你一个公开链接。
3. 发布前锦绣会顺手在 `vite.config.ts` 里把 `server` 和 `preview` 的 `host` 设成 `0.0.0.0`、`allowedHosts` 设成 `true`。这步别省：不设这个，WorkBuddy 的反向代理域名会被 Vite 拦成「Blocked request」，页面打不开。这一步已经做过了，以后不用再管。
4. 拿到的链接长这样：`https://<一串字符>.app.workbuddy.host/?sharecode=<码>`。后面那个 `sharecode` 是访问码——根页面带上它才能进，子资源靠第一次访问时种下的会话放行。所以**分享给别人时，要把整段链接（含 `?sharecode=`）一起发**，只发前半截别人打不开。

## 四、在哪管已经发布的应用

**前往「设置—数据管理—应用」中管理。**

在那里你能看到已发布的应用，可以重新发布（更新内容），也可以下线（下线后那个公开链接就失效了，打不开）。

## 五、几个要注意的小事

- 这个链接是**公开**的，谁拿到都能开、能用。所以别往项目里塞隐私、密钥之类的东西。咱们这个项目本来就是零后端、数据全在浏览器本地，没问题。
- 想撤掉作品，让我「取消发布」或者去上面那个管理页操作就行。
- 目前线上跑的是**生产构建版**（vite build 打包 + vite preview 托管），不是开发版。之前用 dev server 上线时，入口是散装 `/src/main.ts`，sharecode 网关放行首屏后、子模块请求拿不到会话会被 403、页面空白；改生产构建后所有资源收进 `/assets/index-*.js`，随首屏会话一起放行，正常加载。**重新发布端口写死 4173，并且构建和起服务要拆开**：installCmd 设成 `npm install && npx vite build`（构建放 install 阶段、时间预算宽），startCmd 只留 `npx vite preview --host 0.0.0.0 --port 4173 --strictPort`（配合 `port: 4173` 参数）。千万别在 startCmd 里写 `$PORT`——平台不会把它展开成值，空值会让 vite 报 `CACError: option --port value is missing` 启动失败。为什么构建不能塞进 startCmd、卡超时了怎么办，见第六节。
- 这个 `.md` 文件本身是给咱们自己看的备忘录，要不要提交进 git、要不要随仓库公开，你定。

## 六、构建超时这个坑（体积大的项目必看）

这个项目有 **377 个模板、3 万行源码、106M 依赖**。在 WorkBuddy 的沙箱里 `npm install` + `vite build` 比本地慢好几倍，踩出一个坑，记下来省得下次再绕：

- **坑长这样**：一开始把 `npx vite build && npx vite preview` 全写进 startCmd，结果 `vite build` 没在平台给 start 阶段的 **60 秒**窗口内跑完 → 端口一直没监听 → 报错 `SITES_START_FAILED`。平台还会把进程树杀掉，Node 退出时撞上沙箱限制、打印一串 `ResetStdio` / `TrapWebAssemblyOrContinue` 断言（看着吓人，其实是被 kill 的副作用，**不是你代码崩**，本地 `npm run build` 是绿的）。
- **修法**：把构建从 start 阶段挪到 install 阶段。install 的时间预算是 **300 秒**，宽得多。发布时填：installCmd = `npm install && npx vite build`，startCmd = `npx vite preview --host 0.0.0.0 --port 4173 --strictPort`。start 阶段只剩一个秒起的 preview，端口几秒就监听，不会再超时。
- **install 也超时怎么办**：如果还是报 `SITES_SANDBOX_UNAVAILABLE` / `Command execution timed out after 300000ms`，多半是这趟分到的沙箱太慢或太挤。**直接重试一次**——换台负载轻的沙箱往往就过（实测连点两次失败、第三次成功）。这种失败会改动线上环境，旧链接可能短暂打不开，重试成功即恢复。
- **偷懒提速**：发布命令里用 `npx vite build`，**别用 `npm run build`**。`npm run build` 还会跑 `vue-tsc -b` 类型检查 + 「体检闸门」，部署只想要打包结果，纯属浪费时间；直接 `npx vite build` 就够。
- **根治（还没做）**：真要从根上消除这个坑，得把 377 个模板从「构建期全量导入」改成按需懒加载——既能让构建稳稳塞进时限，也能顺带治好「首屏加载慢」这个老毛病。要动手时再说。
