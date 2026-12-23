// src/core/templateLoader.ts —— 模板按需加载器（纯逻辑，不碰 import.meta.glob，可在 node 下单测）
//
// 背景：177 个模板文件约 3.7MB，eager glob 会全部打进首屏包。改为 lazy glob 后，
// index.ts 把「路径对应动态 import 函数」的映射注入这里，本模块负责：
//   - 按目录分组：loadByCategory(cat) 只加载 templates/<cat>/ 下的文件
//     （已核实全部 424 份模板的 category 字段与所在目录名一致；不一致时见下方「错放」处理）
//   - 结果缓存 + 并发去重：同一分类只加载一次
//   - 校验语义与旧 eager 版一致：未注册 category 丢弃+warn、id 撞车丢弃+warn、
//     整文件无一入库 warn。区别仅在时机：warn 在该分类被加载时才发出；
//     id 撞车由「路径序先到先得」变为「先加载者先得」（现数据无撞车）
//   - 顺序：分类内按文件路径字典序（与旧 glob 键序一致）、文件内按导出提取序；
//     loadAll 按注册表顺序拼接
//   - getSourcePath 只能返回已加载模板的路径（未加载返回 null）。
//     全量 id 到路径的索引需一份随模板增删同步维护的清单，有漂移风险且占首屏体积，不做；
//     现有调用方（DeveloperModal）查的都是已加载模板，不受影响。

import type { Template } from '@/types/types'

export type TemplateFileLoader = () => Promise<Record<string, unknown>>

export interface TemplateLoaderOptions {
  // import.meta.glob 的 lazy 映射：'./templates/<目录>/<文件>.ts' 对应加载函数
  files: Record<string, TemplateFileLoader>
  /** 已注册分类（注册表键序即 loadAll 的拼接顺序） */
  categories: readonly string[]
  warn?: (message: string) => void
}

export interface TemplateLoader {
  loadByCategory(cat: string): Promise<Template[]>
  loadAll(): Promise<Template[]>
  getSourcePath(id: string): string | null
}

function isTemplate(x: unknown): x is Template {
  return !!x && typeof x === 'object' && 'id' in (x as any) && 'elements' in (x as any)
}

/** 从一个模板模块里提取全部模板：default 与具名导出都收，数组展开，同文件内 id 去重（与旧版一致） */
export function extractTemplates(mod: Record<string, unknown>): Template[] {
  const out: Template[] = []
  const push = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(push)
    else if (isTemplate(v)) out.push(v)
  }
  push((mod as any).default)
  Object.values(mod).forEach(push)
  const seen = new Set<string>()
  return out.filter((t) => (seen.has(t.id) ? false : (seen.add(t.id), true)))
}

const FILE_RE = /^\.\/templates\/([^/]+)\/[^/]+\.ts$/

export function createTemplateLoader(options: TemplateLoaderOptions): TemplateLoader {
  const warn = options.warn ?? ((m: string) => console.warn(m))
  const registered = new Set(options.categories)

  // 目录对应其下的文件路径（字典序，与旧 eager glob 的键序一致）
  const filesByDir = new Map<string, string[]>()
  for (const file of Object.keys(options.files)) {
    const m = FILE_RE.exec(file)
    if (!m) continue
    const list = filesByDir.get(m[1]) ?? []
    list.push(file)
    filesByDir.set(m[1], list)
  }
  for (const list of filesByDir.values()) list.sort()

  const buckets = new Map<string, Template[]>() // category 对应已入库模板（错放模板也进这里）
  const registeredIds = new Set<string>()
  const sourceMap = new Map<string, string>()
  const processedFiles = new Set<string>() // 已成功处理的文件，重试时跳过，避免重复入库/warn
  const dirPromises = new Map<string, Promise<boolean>>() // 目录对应加载中/已加载状态（resolve 是否全部成功）
  const categoryPromises = new Map<string, Promise<Template[]>>()

  function bucketFor(cat: string): Template[] {
    let b = buckets.get(cat)
    if (!b) buckets.set(cat, (b = []))
    return b
  }

  function processFile(file: string, mod: Record<string, unknown>, warnings: string[]): void {
    const dir = FILE_RE.exec(file)![1]
    const src = file.replace(/^\.\//, 'src/core/')
    const found = extractTemplates(mod)
    let accepted = 0
    for (const t of found) {
      if (!registered.has(t.category)) {
        warnings.push(`[模板] ${src} 中「${t.name || t.id}」的 category「${t.category}」不在注册表，未入库`)
        continue
      }
      if (registeredIds.has(t.id)) {
        warnings.push(`[模板] ${src} 中 id「${t.id}」与已入库模板撞车，整份丢弃`)
        continue
      }
      registeredIds.add(t.id)
      sourceMap.set(t.id, src)
      if (t.category !== dir) {
        // 错放：不丢模板，按声明的 category 入库（其分类已加载则直接进已返回的数组），
        // 但它不会出现在 loadByCategory(所在目录) 的结果里，请把文件挪到正确目录。
        warnings.push(`[模板] ${src} 中「${t.name || t.id}」的 category「${t.category}」与所在目录「${dir}」不一致，已按 category 入库，请挪文件`)
      }
      bucketFor(t.category).push(t)
      accepted++
    }
    if (!accepted && found.length) warnings.push(`[模板] ${src} 没有一份模板成功入库`)
  }

  /** 加载一个目录的全部文件（并行拉取、按路径序处理以保证顺序确定）。resolve false 表示有文件加载失败。 */
  function loadDir(dir: string): Promise<boolean> {
    const existing = dirPromises.get(dir)
    if (existing) return existing
    const promise = (async () => {
      const files = (filesByDir.get(dir) ?? []).filter((f) => !processedFiles.has(f))
      const settled = await Promise.all(
        files.map(async (file) => {
          try {
            return { file, mod: await options.files[file]() }
          } catch (err) {
            return { file, err }
          }
        }),
      )
      const warnings: string[] = []
      let allOk = true
      for (const r of settled) {
        if ('err' in r) {
          allOk = false
          const src = r.file.replace(/^\.\//, 'src/core/')
          warnings.push(`[模板] ${src} 加载失败，已跳过（下次调用会重试）：${r.err instanceof Error ? r.err.message : String(r.err)}`)
          continue
        }
        processedFiles.add(r.file)
        processFile(r.file, r.mod, warnings)
      }
      if (warnings.length) warn(warnings.join('\n'))
      return allOk
    })()
    dirPromises.set(dir, promise)
    // 有文件失败则不缓存本轮，下次调用只重试失败的文件（已处理文件被 processedFiles 跳过）
    void promise.then((ok) => {
      if (!ok && dirPromises.get(dir) === promise) dirPromises.delete(dir)
    })
    return promise
  }

  function loadByCategory(cat: string): Promise<Template[]> {
    if (!registered.has(cat)) return Promise.resolve([])
    const existing = categoryPromises.get(cat)
    if (existing) return existing
    const promise = loadDir(cat).then((ok) => {
      if (!ok && categoryPromises.get(cat) === promise) categoryPromises.delete(cat)
      return bucketFor(cat)
    })
    categoryPromises.set(cat, promise)
    return promise
  }

  async function loadAll(): Promise<Template[]> {
    // 注册分类并行加载（与 loadByCategory 共享缓存）；非注册目录（如 _fx 辅助文件、
    // 或误放模板的目录）也扫一遍，保证与旧 eager 版的全量结果一致。
    const extraDirs = [...filesByDir.keys()].filter((d) => !registered.has(d))
    const [byCategory] = await Promise.all([
      Promise.all(options.categories.map((cat) => loadByCategory(cat))),
      Promise.all(extraDirs.map((dir) => loadDir(dir))),
    ])
    // byCategory[i] 即该分类的 bucket 本身，错放模板在本轮被发现时已 push 进去
    return byCategory.flat()
  }

  function getSourcePath(id: string): string | null {
    return sourceMap.get(id) ?? null
  }

  return { loadByCategory, loadAll, getSourcePath }
}

// ===== 后台补齐调度：idle 分片 + 限并发 + 插队（纯逻辑，scheduleIdle 可注入单测）=====
//
// 首帧只等第一分类，其余分类若 Promise.all 全量拉（33 分类约 3.65MB chunk）会与
// 首交互抢网络/主线程。这里把补齐放进空闲分片：每个 idle 回调最多把在飞数补到
// concurrency，任务完成不立即补位、等下一个 idle 切片；用户主动切分类/搜索时
// prioritize/prioritizeAll 插队立即加载目标，不等空闲。

export interface IdleDeadlineLike {
  timeRemaining(): number
}

export interface BackgroundLoaderOptions {
  /** 后台在飞上限（默认 4）；单目标插队可短暂超出，见 prioritize */
  concurrency?: number
  /**
   * 后台到达批量合并窗口（ms，默认 0 不合并）：窗口内的非插队到达先攒着，
   * 到期一次性逐个通知 onLoaded，把「逐分类触发左栏重渲染」合并成一帧一次。
   * 插队/紧急到达立即通知并顺带 flush 已攒的；done 在 flush 后才 resolve。
   */
  batchMs?: number
  /** 空闲调度注入点（默认 requestIdleCallback，无则 setTimeout 兜底） */
  scheduleIdle?: (cb: (deadline?: IdleDeadlineLike) => void) => void
  onError?: (key: string, err: unknown) => void
}

export interface BackgroundLoader<T> {
  /** 入队后台补齐（去重：已排队/已加载的键忽略） */
  enqueue(keys: readonly string[]): void
  /** 单目标插队：立即开始，不等 idle、也不受并发上限挡（用户正盯着它） */
  prioritize(key: string): void
  /** 一组目标插队到队首：立即补位但仍守并发上限，完成一个补一个 */
  prioritizeMany(keys: readonly string[]): void
  /** 全部转入紧急模式：不等 idle，完成即补位（仍守并发上限），如用户开始搜索 */
  prioritizeAll(): void
  /** 队列排空且在飞为 0 时 resolve（单键失败也算完成，错误走 onError） */
  readonly done: Promise<void>
}

function defaultScheduleIdle(cb: (deadline?: IdleDeadlineLike) => void): void {
  const ric = (globalThis as { requestIdleCallback?: unknown }).requestIdleCallback
  if (typeof ric === 'function') {
    // timeout 兜底：页面一直忙也不能让补齐无限期饿死
    ;(ric as (fn: (d: IdleDeadlineLike) => void, opts: { timeout: number }) => void)(
      (d) => cb(d),
      { timeout: 2000 },
    )
  } else {
    setTimeout(() => cb(), 200)
  }
}

// ===== 后台补齐活动标记：供缩略图管线降优先级 =====
// idle 补齐期间主线程已被分类解析+左栏更新占用，截图再抢会叠成长任务。
// useThumbnails 读这个标记把截图门控收紧（更长静默窗 + 张间节流），
// 而不是无限推迟到补齐后（用户正盯着的分类不该等 30s 才有真实缩略图）。
// 只统计 enqueue 的后台补齐；done resolve 时注销。一个加载器只计一次，
// done 后再 enqueue 不重新计数（App 只在启动时 enqueue 一次）。
let activeBackgroundLoaders = 0
export function isBackgroundTemplateLoading(): boolean {
  return activeBackgroundLoaders > 0
}

export function createBackgroundLoader<T>(
  load: (key: string) => Promise<T>,
  onLoaded: (key: string, value: T, meta: { priority: boolean; urgent: boolean }) => void,
  options: BackgroundLoaderOptions = {},
): BackgroundLoader<T> {
  const concurrency = Math.max(1, options.concurrency ?? 4)
  const batchMs = Math.max(0, options.batchMs ?? 0)
  const scheduleIdle = options.scheduleIdle ?? defaultScheduleIdle
  const queue: Array<{ key: string; priority: boolean }> = []
  const started = new Set<string>() // 已开始或已完成（含失败，不自动重试，与分类缓存语义一致）
  let active = 0
  let urgent = false
  let idleScheduled = false
  let everEnqueued = false
  let countedActive = false
  const notifyBuffer: Array<{ key: string; value: T }> = []
  let batchTimer: ReturnType<typeof setTimeout> | undefined
  let resolveDone!: () => void
  const done = new Promise<void>((resolve) => { resolveDone = resolve })
  let doneResolved = false

  function checkDone(): void {
    if (!doneResolved && everEnqueued && !queue.length && active === 0 && !notifyBuffer.length) {
      doneResolved = true
      if (countedActive) { countedActive = false; activeBackgroundLoaders-- }
      resolveDone()
    }
  }

  /** 把攒着的后台到达一次性通知出去（调用方随后在同一帧只重渲染一次） */
  function flushNotify(): void {
    if (batchTimer !== undefined) { clearTimeout(batchTimer); batchTimer = undefined }
    if (!notifyBuffer.length) return
    const batch = notifyBuffer.splice(0, notifyBuffer.length)
    for (const { key, value } of batch) onLoaded(key, value, { priority: false, urgent })
    checkDone()
  }

  function notify(key: string, value: T, priority: boolean): void {
    if (batchMs > 0 && !priority && !urgent) {
      notifyBuffer.push({ key, value })
      if (batchTimer === undefined) batchTimer = setTimeout(flushNotify, batchMs)
      return
    }
    // 插队/紧急到达是用户正等着的：先把攒着的旧到达 flush 掉保序，再立即通知本个
    flushNotify()
    onLoaded(key, value, { priority, urgent })
  }

  function scheduleIdleOnce(): void {
    if (idleScheduled || urgent || !queue.length) return
    idleScheduled = true
    scheduleIdle((deadline) => {
      idleScheduled = false
      // 在飞已满时不空转 idle：等任务完成时再排下一个切片
      if (active < concurrency) pump(true, deadline)
    })
  }

  function start(key: string, priority = false): void {
    started.add(key)
    active++
    void (async () => load(key))()
      .then((value) => { notify(key, value, priority) })
      .catch((err) => { options.onError?.(key, err) })
      .finally(() => {
        active--
        // 紧急模式完成即补位；普通模式只放行队首的插队项，后台项等 idle 切片
        pump(urgent)
        checkDone()
      })
  }

  function pump(allowBackground: boolean, deadline?: IdleDeadlineLike): void {
    let startedThisSlice = 0
    while (queue.length && active < concurrency) {
      const head = queue[0]
      if (!urgent && !head.priority && !allowBackground) break
      // 本切片已启动过且空闲额度耗尽：剩下的留给下一个 idle，别把解析挤进忙帧
      if (!urgent && !head.priority && deadline && startedThisSlice > 0 && deadline.timeRemaining() <= 1) break
      queue.shift()
      startedThisSlice++
      start(head.key, head.priority)
    }
    if (queue.length && !urgent && active < concurrency) scheduleIdleOnce()
  }

  return {
    done,
    enqueue(keys) {
      everEnqueued = true
      if (!countedActive && !doneResolved) { countedActive = true; activeBackgroundLoaders++ }
      for (const key of keys) {
        if (started.has(key) || queue.some((q) => q.key === key)) continue
        queue.push({ key, priority: false })
      }
      if (urgent) pump(true)
      else scheduleIdleOnce()
      checkDone()
    },
    prioritize(key) {
      everEnqueued = true
      flushNotify()
      if (started.has(key)) return
      const at = queue.findIndex((q) => q.key === key)
      if (at >= 0) queue.splice(at, 1)
      start(key, true)
    },
    prioritizeMany(keys) {
      everEnqueued = true
      flushNotify()
      const front: Array<{ key: string; priority: boolean }> = []
      for (const key of keys) {
        if (started.has(key) || front.some((q) => q.key === key)) continue
        const at = queue.findIndex((q) => q.key === key)
        if (at >= 0) queue.splice(at, 1)
        front.push({ key, priority: true })
      }
      queue.unshift(...front)
      pump(false)
      checkDone()
    },
    prioritizeAll() {
      urgent = true
      flushNotify()
      pump(true)
    },
  }
}
