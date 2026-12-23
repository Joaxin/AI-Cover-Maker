// src/core/templates/_fx/common.ts
// 模板批量生产期的通用小件：新模板请直接从这里 import，不要在模板文件里再复制一份。
// 两种 seeded 序列不同、返回域不同（整数 / 0..1），不可互换——按同文件历史用法选别名。

/** LCG，返回 0..0x7fffffff 的整数 */
export function seededInt(seed: number) { let x = seed; return () => { x = (x * 1103515245 + 12345) & 0x7fffffff; return x } }

/** 经典 Numeric Recipes LCG，返回 [0,1) 小数 */
export function seeded01(seed: number) { let s = (seed % 233280 + 233280) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280 } }

/** 包成 data:image/svg+xml（带 viewBox，绝大多数模板用这个） */
export function svgUri(inner: string, w: number, h: number) {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`
}

/** 同上，不带 viewBox（仅 acg-extra 的历史形态，新模板勿用） */
export function svgUriNoVb(inner: string, w: number, h: number) {
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${inner}</svg>`
}

// ===== 统一字体常量 =====
// 模板只从这里（或 _fx/trend 转出）import 字体栈，不要再在模板文件里本地定义或内联字面量：
// 同一字体栈全仓只有一份定义，改栈只改一处。
// HEI/SONG/HAND 改指内置 OFL 字体栈（思源黑/思源宋/霞鹜文楷），跨设备一致、
// 不再靠系统字体合成加粗；子集外字符按栈回退系统字体。
import {
  COVER_BRUSH_STACK,
  COVER_DISPLAY_STACK,
  COVER_KUAILE_STACK,
  COVER_SANS_STACK,
  COVER_SERIF_STACK,
  COVER_WENKAI_STACK
} from '@/fonts/bundledFonts'

export const SANS = 'Helvetica, Arial, sans-serif'
export const HEI = COVER_SANS_STACK
export const YAHEI = '"Microsoft YaHei", "PingFang SC", sans-serif'
export const SONG = COVER_SERIF_STACK
export const SONG_ST = 'Songti SC, STSong, SimSun, serif'
export const STSONG = 'STSong, Songti SC, SimSun, serif'
export const SERIF = 'Didot, "Bodoni MT", Georgia, serif'
export const MONO = 'Consolas, Menlo, "Courier New", monospace'
export const COURIER = 'Courier New, monospace'
export const IMPACT = 'Impact, "Arial Black", Haettenschweiler, sans-serif'
export const IMPACT_SANS = 'Impact, sans-serif'
export const HEAD = '"Arial Black", Impact, "PingFang SC", "Microsoft YaHei", sans-serif'
export const KAITI = 'STKaiti, KaiTi, "Kaiti SC", serif'
export const CN_HAND = 'STXingkai, Xingkai SC, 华文行楷, STKaiti, cursive'
export const FANG = 'STFangsong, FangSong, "FangSong SC", serif'
export const ROUNDED = 'Varela Round, Yuanti SC, "PingFang SC", "Microsoft YaHei", sans-serif'
export const COMIC = 'Comic Sans MS, cursive'
export const INTER = 'Inter, sans-serif'
export const SYSTEM_UI = 'system-ui, sans-serif'
export const HAND = COVER_WENKAI_STACK
/** 得意黑：窄斜美术字，海报/电商/视频标题（字形不全合大陆规范，学术/政务勿作默认） */
export const DISPLAY = COVER_DISPLAY_STACK
/** 站酷快乐体：圆趣手写，可爱/美食/儿童 */
export const KUAILE = COVER_KUAILE_STACK
/** 马善政：毛笔书法，中国风/节日（子集 1.7MB，懒加载，弱网首选时等待明显） */
export const BRUSH = COVER_BRUSH_STACK

/** font token 样板：{ label, default, options } 三件套的工厂，每次调用都是新对象/新数组，
 *  不与其它模板共享引用（resolver 深拷贝之外也不怕原地改）。 */
export function fontTok(label: string, def: string, options: string[]) {
  return { label, default: def, options }
}
