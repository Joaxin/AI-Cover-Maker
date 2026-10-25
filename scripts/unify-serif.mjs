// scripts/unify-serif.mjs
// Complete P0 serif unification: fold the simplified serif stacks into the canonical
// SERIF stack from _fx/trend.ts:  Didot, "Bodoni MT", Georgia, serif
// Safe: all are serif stacks (zero semantic change; on Windows both render as Georgia anyway).
// Ordering matters: resolve the longer variant first, then the standalone one with a
// negative lookbehind so we never touch the canonical string's own trailing "Georgia, serif".
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'src/core/templates'
const CANON = 'Didot, "Bodoni MT", Georgia, serif'

function walk(dir) {
  const out = []
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    const s = statSync(p)
    if (s.isDirectory()) { if (e === '_fx') continue; out.push(...walk(p)) }
    else if (e.endsWith('.ts')) out.push(p)
  }
  return out
}
const files = walk(ROOT)

const reLong = /Didot, Georgia, serif/g                       // longer variant first
const reShort = /(?<!Didot, )(?<!Bodoni MT", )Georgia, serif/g  // standalone, not inside canonical

let total = 0
const changed = []
for (const f of files) {
  const text = readFileSync(f, 'utf8')
  let n = 0
  const t1 = text.replace(reLong, (m) => { n++; return CANON })
  const t2 = t1.replace(reShort, (m) => { n++; return CANON })
  if (t2 !== text) {
    writeFileSync(f, t2)
    total += n
    changed.push(`${f.replace(ROOT + '/', '')}  (${n})`)
  }
}
console.log(`统一衬线栈：替换 ${total} 处，改动 ${changed.length} 个文件`)
for (const c of changed) console.log('  ' + c)
