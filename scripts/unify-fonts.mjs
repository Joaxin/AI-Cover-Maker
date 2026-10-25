// P0 字体栈统一：把漂移的 SERIF / KAITI(KAI) / IMPACT 就地改成规范栈，消除"同名不同字体"。
// 不改 import 结构（零风险）；SANS/HEI/SONG/MONO 全库已一致，不动。
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(process.cwd(), 'src/core/templates')
const files = []
;(function walk(d){ for (const e of readdirSync(d,{withFileTypes:true})) {
  const p = join(d,e.name)
  if (e.isDirectory()) walk(p)
  else if (e.name.endsWith('.ts')) files.push(p)
} })(ROOT)

const CANON_SERIF  = 'Didot, "Bodoni MT", Georgia, serif'
const CANON_KAITI  = 'STKaiti, KaiTi, "Kaiti SC", serif'
const CANON_IMPACT = 'Impact, "Arial Black", Haettenschweiler, sans-serif'

// [from, to] — 仅替换就地常量里的值，元素仍用 fontFamily: ALIAS
const REPL = [
  ['Didot, Georgia, "Times New Roman", serif', CANON_SERIF],
  ['Georgia, "Times New Roman", serif', CANON_SERIF],
  ['Didot, Bodoni MT, Georgia, serif', CANON_SERIF],
  ['Georgia, Didot, serif', CANON_SERIF],
  ['STKaiti, KaiTi, serif', CANON_KAITI],
  ['STKaiti, KaiTi, "PingFang SC", serif', CANON_KAITI],
  ['Impact, "Arial Black", sans-serif', CANON_IMPACT],
  ['Impact, Haettenschweiler, "Arial Black", sans-serif', CANON_IMPACT],
]

let total = 0
const log = []
for (const f of files) {
  let src = readFileSync(f,'utf8')
  const before = src
  for (const [from,to] of REPL) {
    if (src.includes(from)) { const n=(src.match(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'))||[]).length; src=src.split(from).join(to); total+=n }
  }
  if (src!==before) { writeFileSync(f,src); log.push(f.split(/src[\\/]core[\\/]templates[\\/]/)[1]) }
}
console.log(`统一字体栈：共替换 ${total} 处，改动 ${log.length} 个文件：`)
for (const l of log) console.log('  - '+l)
