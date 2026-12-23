// src/composables/useThumbnails.ts —— 方案 A 的调度层
//
// 职责：1. 卡片取图（有缓存用缓存，没有先显示手绘 SVG 占位）2. 只对进入视口的卡片触发生成
// 3. 串行生成并把结果写进 IndexedDB。
//
// 为什么必须懒生成：全库 400+ 模板，每个都要真实渲染一遍再截图（约 100~300ms），
// 一次性做满会长时间占住主线程。IntersectionObserver 保证只有真正被看到的那几张才干活。
//
// 性能口径（Round 2）：
// - thumbs 是 reactive 记录、逐键增量赋值：某张图到达只触发订阅了该键的 tile 子组件，
//   不再整表替换触发左栏整片重渲染（tile 侧 per-tile computed 只调一次 thumbFor）。
// - 截图交互门控：拖拽/滚动/输入后静默 1.5s 才开工新截图；后台模板补齐期收紧到 2s
//   并在张间节流，给补齐让路（降优先级而非无限推迟）。
// - IO root 用各自的滚动容器（.nice-scroll），rootMargin 收紧到 160px 预热。
// - 全部索引表封顶：thumbs 120（与 thumbCache.memory 同口径）、按 id 索引表 512，
//   同 id 内容变化时旧键条目立即收敛删除，不只进不出。
import { reactive, type Ref } from 'vue'
import type { Template } from '@/types/types'
import { dropThumbMemory, getThumb, peekThumb, putThumb, thumbCacheKey, THUMB_MEMORY_CAP } from '@/utils/thumbCache'
import { isBackgroundTemplateLoading } from '@/core/templateLoader'

export interface ThumbForge {
  capture(tpl: Template): Promise<string>
}

/** thumbs 响应式表上限（与 thumbCache 内存层同口径，淘汰图仍在 IndexedDB 可 hydrate 回） */
export const THUMBS_CAP = THUMB_MEMORY_CAP
/** 按模板 id 索引的跟踪表上限（byKey/keyById/done/failed/attempts 共用） */
export const THUMB_TRACKED_CAP = 512
/** 交互后静默窗：拖拽/滚动/输入后多久不开工新截图 */
export const CAPTURE_QUIET_MS = 1500
/** 后台模板补齐期的静默窗（降优先级） */
export const CAPTURE_QUIET_BG_MS = 2000
/** 后台补齐期张间节流：拍完一张至少歇这么久，给分类解析/左栏更新留主线程 */
export const CAPTURE_BG_THROTTLE_MS = 600

/**
 * 截图门控纯函数：距下一次允许开工还要等多久（0 = 可开工）。
 * lastInteract=0 表示还没交互过，不等待。
 */
export function captureGateWaitMs(now: number, lastInteract: number, backgroundLoading: boolean): number {
  if (!lastInteract) return 0
  const quiet = backgroundLoading ? CAPTURE_QUIET_BG_MS : CAPTURE_QUIET_MS
  return Math.max(0, lastInteract + quiet - now)
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export function useThumbnails(forgeRef: Ref<ThumbForge | null>) {
  // 全部状态按「缓存键」（id + 模板内容指纹）索引，不按纯 id：
  // 模板内容/token/尺寸变了键就变，旧图的 done/failed/缓存都不会挡住重新生成。
  /** 缓存键对应真实渲染缩略图 dataURL（reactive 逐键赋值，只唤醒订阅该键的 tile） */
  const thumbs = reactive<Record<string, string>>({})
  /** thumbs 插入序（LRU 淘汰用；命中刷新顺序在 setThumb/request 里做，渲染期不改序） */
  const thumbOrder: string[] = []
  /** 缓存键对应模板对象：截图时需要完整 Template，不只是 id */
  const byKey = new Map<string, Template>()
  /** 模板 id 对应当前内容对应的缓存键（IntersectionObserver 只报 id，靠它翻译） */
  const keyById = new Map<string, string>()

  const queue: string[] = []
  const done = new Set<string>()
  const failed = new Set<string>()
  const attempts = new Map<string, number>()
  const hydrating = new Set<string>()
  /** hydrate 期间被 IO 点名要图的键：hydrate 落空后直接入队截图，不丢请求也不重复拍 */
  const wantedAfterHydrate = new Set<string>()
  const retryTimers = new Set<ReturnType<typeof setTimeout>>()
  // stop() 代次（#15）：stop 时递增，在途 waitGate/pump 据此尽快退出，不留后台截图
  let epoch = 0
  let running = false
  const MAX_ATTEMPTS = 3

  function setThumb(key: string, url: string) {
    thumbs[key] = url
    const at = thumbOrder.indexOf(key)
    if (at >= 0) thumbOrder.splice(at, 1)
    thumbOrder.push(key)
    while (thumbOrder.length > THUMBS_CAP) {
      const oldest = thumbOrder.shift()!
      // 淘汰只删响应式表：图还在 thumbCache.memory / IndexedDB，
      // tile 下次求值 peek/hydrate 命中即恢复，不闪占位（memory 同步淘汰时才 hydrate）
      delete thumbs[oldest]
    }
  }

  function dropThumb(key: string) {
    delete thumbs[key]
    const at = thumbOrder.indexOf(key)
    if (at >= 0) thumbOrder.splice(at, 1)
  }

  /** 同 id 换了内容（新键）：旧键的全部跟踪条目立即收敛删除，不留只进不出的残骸 */
  function dropKey(key: string) {
    byKey.delete(key)
    done.delete(key)
    failed.delete(key)
    attempts.delete(key)
    wantedAfterHydrate.delete(key)
    dropThumb(key)
    dropThumbMemory(key)
  }

  /** 跟踪表封顶：超出时按 id 插入序淘汰最旧的（正在排队的键不淘汰） */
  function trimTracked() {
    while (keyById.size > THUMB_TRACKED_CAP) {
      let evicted = false
      for (const [id, key] of keyById) {
        if (queue.includes(key)) continue
        keyById.delete(id)
        dropKey(key)
        evicted = true
        break
      }
      if (!evicted) return
    }
  }

  function register(tpl: Template): string {
    const key = thumbCacheKey(tpl)
    const prevKey = keyById.get(tpl.id)
    if (prevKey && prevKey !== key) dropKey(prevKey)
    // 永远以最新对象为准：同 id 换了新设计时，截图必须拍新对象而不是首见的旧对象
    byKey.set(key, tpl)
    if (!prevKey) {
      keyById.set(tpl.id, key)
      trimTracked()
    } else if (prevKey !== key) {
      keyById.set(tpl.id, key)
    }
    return key
  }

  /** 卡片取图：命中缓存则返回真实截图，否则回落到模板自带的手绘 SVG（立即有画面，不空白） */
  function thumbFor(tpl: Template): string {
    const key = register(tpl)
    const hit = thumbs[key] || peekThumb(key)
    if (hit) return hit
    if (!hydrating.has(key)) void hydrate(key)
    return tpl.thumbnail
  }

  async function hydrate(key: string) {
    hydrating.add(key)
    try {
      const v = await getThumb(key)
      if (v) setThumb(key, v)
      else if (wantedAfterHydrate.has(key)) enqueue(key)
    } catch {
      // 读缓存失败就用占位图，不抛给渲染层
    } finally {
      hydrating.delete(key)
      wantedAfterHydrate.delete(key)
    }
  }

  function enqueue(key: string) {
    // done 不挡入队：图可能已被 thumbs/memory 双表淘汰（done 还留着），
    // 此时重新滚到应能经 hydrate 落空后重新截图，而不是永久占位
    if (failed.has(key) || thumbs[key]) return
    if (queue.includes(key)) return
    queue.push(key)
    void pump()
  }

  function request(id: string) {
    const key = keyById.get(id)
    if (!key) return
    if (thumbs[key]) {
      // 正在被看的图刷新 LRU 顺序，避免被后续到达的新图淘汰（IO 回调非渲染期，改序安全）
      const at = thumbOrder.indexOf(key)
      if (at >= 0 && at < thumbOrder.length - 1) {
        thumbOrder.splice(at, 1)
        thumbOrder.push(key)
      }
      return
    }
    const cached = peekThumb(key)
    if (cached) { setThumb(key, cached); done.add(key); return }
    if (hydrating.has(key)) { wantedAfterHydrate.add(key); return }
    enqueue(key)
  }

  /**
   * 截图是重活。连续跑会长时间占住主线程 —— Windows 上最直观的表现就是鼠标指针一阵阵闪，
   * 且用户滚动/拖拽会被卡住。所以开工前必须同时满足：
   *   1. 距上一次交互（拖拽移动/滚动/输入/按键）已过静默窗（补齐期更长）
   *   2. 浏览器真的给了空闲时间片（requestIdleCallback）
   * 不满足就退回去等，绝不硬抢主线程；等待期间的新交互会顺延静默窗。
   */
  let lastInteract = 0
  const markInteract = () => { lastInteract = Date.now() }
  const markPointerMove = (e: PointerEvent) => { if (e.buttons > 0) markInteract() }

  async function waitGate(myEpoch: number): Promise<void> {
    for (;;) {
      if (myEpoch !== epoch) return // stop() 后立即放行，pump 见代次变化自行退出（#15）
      const wait = captureGateWaitMs(Date.now(), lastInteract, isBackgroundTemplateLoading())
      if (wait > 0) { await sleep(Math.min(wait, 250)); continue }
      await waitIdleSlice()
      // idle 切片等待期间可能又发生了交互：复查一次静默窗再放行
      if (captureGateWaitMs(Date.now(), lastInteract, isBackgroundTemplateLoading()) <= 0) return
    }
  }

  function waitIdleSlice(): Promise<void> {
    return new Promise((resolve) => {
      const ric = typeof window !== 'undefined'
        ? (window as any).requestIdleCallback as
          | ((cb: () => void, opts?: { timeout: number }) => number)
          | undefined
        : undefined
      if (typeof ric === 'function') ric(() => resolve(), { timeout: 800 })
      else setTimeout(resolve, 48)
    })
  }

  // 截图失败多是瞬时的（字体/图片还没落定）：有限重试，别一次失败整会话都用占位图。
  // 内容变化会换新键，天然获得全新重试额度。
  function markFailed(key: string) {
    const n = (attempts.get(key) || 0) + 1
    attempts.set(key, n)
    if (n >= MAX_ATTEMPTS) { failed.add(key); return }
    const timer = setTimeout(() => {
      retryTimers.delete(timer)
      enqueue(key)
    }, 1500 * n)
    retryTimers.add(timer)
  }

  async function pump() {
    if (running) return
    const forge = forgeRef.value
    if (!forge) return
    running = true
    const myEpoch = epoch
    try {
      while (queue.length) {
        await waitGate(myEpoch)
        if (myEpoch !== epoch) break // stop() 已清队列并取消定时器（#15）
        const key = queue.shift()
        if (!key) break
        if (thumbs[key]) continue // 排队期间 hydrate 已补上图，不重复拍
        const tpl = byKey.get(key)
        if (!tpl) continue
        // 排队期间模板内容又变了（keyById 已指向新键）：旧键这张拍了也没人看，跳过省主线程
        if (keyById.get(tpl.id) !== key) continue
        try {
          const url = await forge.capture(tpl)
          if (url) {
            await putThumb(key, url)
            setThumb(key, url)
            done.add(key)
            attempts.delete(key)
          } else {
            markFailed(key)
          }
        } catch {
          markFailed(key)
        }
        // 后台补齐期降优先级：张间节流，把主线程让给分类解析与左栏更新
        if (queue.length && isBackgroundTemplateLoading()) await sleep(CAPTURE_BG_THROTTLE_MS)
      }
    } finally {
      running = false
      // stop 后又 observe 的新请求可能在旧 pump 退出前被 running 挡下：队列非空就续跑
      if (queue.length) void pump()
    }
  }

  // ===== 可见性观察：只对滚进视口的卡片生成 =====
  // IO root 用 img 各自所在的滚动容器（.nice-scroll：分类/过滤/搜索三视图各一个），
  // 而不是浏览器视口：面板被抽屉移出/折叠时不误触发，rootMargin 相对容器收紧预热范围。
  let mo: MutationObserver | null = null
  const ios = new Map<Element | null, IntersectionObserver>()
  // 强 Map（非 WeakMap）：要能枚举并 unobserve 已脱离 DOM 的 img——
  // IO 对观察目标是强引用，从不 unobserve 时侧栏切视图产生的脱离节点会被无限持有。
  const observed = new Map<Element, Element | null>()
  let scanTimer: number | undefined

  function ioFor(container: Element | null): IntersectionObserver {
    let io = ios.get(container)
    if (io) return io
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.target.isConnected) {
            ios.get(observed.get(e.target) ?? null)?.unobserve(e.target)
            observed.delete(e.target)
            continue
          }
          if (!e.isIntersecting) continue
          const id = (e.target as HTMLElement).dataset.thumbId
          if (id) request(id)
        }
      },
      // 提前 160px 预热：滚到之前就已经生成好，用户不会看到"占位图突然变真实图"的闪跳；
      // 比旧 300px 收紧，少为还没滚到的卡片提前占主线程
      { root: container, rootMargin: '160px 0px' },
    )
    ios.set(container, io)
    return io
  }

  function pruneObserved() {
    for (const [el, container] of observed) {
      if (!el.isConnected) { ios.get(container)?.unobserve(el); observed.delete(el) }
    }
    // 滚动容器随视图切换卸载：其 IO 一并断开删除，不留空转观察器
    for (const [container, io] of ios) {
      if (container && !container.isConnected) { io.disconnect(); ios.delete(container) }
    }
  }

  function scan(root: HTMLElement) {
    pruneObserved()
    root.querySelectorAll<HTMLElement>('img[data-thumb-id]').forEach((el) => {
      if (observed.has(el)) return
      const container = el.closest('.nice-scroll')
      observed.set(el, container)
      ioFor(container).observe(el)
    })
  }

  function scheduleScan(root: HTMLElement) {
    if (scanTimer !== undefined) clearTimeout(scanTimer)
    scanTimer = setTimeout(() => scan(root), 120) as unknown as number
  }

  // 交互门控监听：拖拽（pointerdown + 按住移动 + 抬起）、滚轮/触摸滚动、任意容器滚动、
  // 按键与文本输入都刷新静默窗。scroll 用捕获相位才能收到嵌套滚动容器的事件。
  const INTERACT_EVENTS = ['pointerdown', 'pointerup', 'wheel', 'keydown', 'input', 'touchstart', 'touchmove'] as const

  /** 挂到侧栏根节点上：之后展开分类 / 切视图 / 搜索都会自动被 MutationObserver 接管 */
  function observe(root: HTMLElement | null) {
    stop()
    if (!root || typeof IntersectionObserver === 'undefined') return
    INTERACT_EVENTS.forEach((ev) => window.addEventListener(ev, markInteract, { passive: true }))
    window.addEventListener('pointermove', markPointerMove, { passive: true })
    window.addEventListener('scroll', markInteract, { passive: true, capture: true })
    scan(root)
    if (typeof MutationObserver !== 'undefined') {
      mo = new MutationObserver(() => scheduleScan(root))
      mo.observe(root, { childList: true, subtree: true })
    }
  }

  function stop() {
    epoch++ // 在途 waitGate/pump 据此退出（#15）
    queue.length = 0
    if (scanTimer !== undefined) { clearTimeout(scanTimer); scanTimer = undefined }
    for (const t of retryTimers) clearTimeout(t)
    retryTimers.clear()
    for (const io of ios.values()) io.disconnect()
    ios.clear()
    observed.clear()
    mo?.disconnect(); mo = null
    if (typeof window !== 'undefined') {
      INTERACT_EVENTS.forEach((ev) => window.removeEventListener(ev, markInteract))
      window.removeEventListener('pointermove', markPointerMove)
      window.removeEventListener('scroll', markInteract, { capture: true })
    }
  }

  return { thumbs, thumbFor, request, observe, stop }
}

/**
 * 缩略图卡片帧样式：按模板真实画幅定帧，永不裁切。
 *
 * 旧版所有卡片强制 aspect-[4/5] + object-cover：16:9 横版被裁掉左右、
 * 9:16 竖版被裁掉上下，选模板时看到的构图与成品不是一回事。
 * 现在帧的宽高比 = canvas 真实比例，但做有界 clamp：
 *   - 帧高/帧宽 ∈ [9/16, 5/4]（即帧比例 ∈ [4/5, 16/9]）
 *   - 全库画幅分布：4:5×105 / 1:1×151 / 16:9×80 / 9:16×61 / 3:4×20 / 2.35:1×7，
 *     clamp 只影响 9:16 与 2.35:1 两个极端，其余帧比例与画幅完全一致。
 *   - 极端画幅在帧内 object-contain 完整显示（留边），图片本身永远不裁、不拉伸。
 * 留边底色取模板画布底色（token 引用则解 token 默认值），留边与封面融为一体；
 * 取不到时回落到 --raised 骨架底色（见 style.css .thumb-frame）。
 */
export function thumbFrameStyle(tpl: Template): { aspectRatio: string; backgroundColor?: string } {
  const c = tpl.canvas
  const w = c?.defaultWidth || c?.virtualWidth || 1080
  const h = c?.defaultHeight || c?.virtualHeight || 1350
  const ratio = Math.min(16 / 9, Math.max(4 / 5, w / h))
  const style: { aspectRatio: string; backgroundColor?: string } = {
    aspectRatio: `${ratio.toFixed(4)} / 1`,
  }
  const bg = resolveCanvasBg(tpl)
  if (bg) style.backgroundColor = bg
  return style
}

function resolveCanvasBg(tpl: Template): string | undefined {
  const raw = tpl.canvas?.backgroundColor as unknown
  let v: unknown = raw
  if (raw && typeof raw === 'object' && '$t' in (raw as Record<string, unknown>)) {
    // 形如 { $t: 'colors.bg' } 时查 tokens.colors.bg.default
    const path = String((raw as Record<string, unknown>).$t).split('.')
    let node: unknown = tpl.tokens
    for (const seg of path) {
      if (!node || typeof node !== 'object') { node = undefined; break }
      node = (node as Record<string, unknown>)[seg]
    }
    v = (node as { default?: unknown } | undefined)?.default
  }
  // 只放行明确的颜色字面量，token 里混入的其它值不进 style
  if (typeof v === 'string' && /^(#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()/.test(v.trim())) return v.trim()
  return undefined
}
