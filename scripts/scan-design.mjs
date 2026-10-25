// 设计感量化扫描：字体栈漂移 / 写死 hex / 几何风险（出血·溢出·低透大字）
// 用法：node scripts/scan-design.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = join(process.cwd(), 'src/core/templates')
const rel = (f) => f.split(/src[\\/]core[\\/]templates[\\/]/)[1] || f
const files = []
;(function walk(d){ for (const e of readdirSync(d,{withFileTypes:true})) {
  const p = join(d,e.name)
  if (e.isDirectory()) walk(p)
  else if (e.name.endsWith('.ts')) files.push(p)
} })(ROOT)

// ---------- 1. 字体栈漂移 ----------
const FONT_RE = /const\s+([A-Z][A-Z0-9]*)\s*=\s*'([^']+)'/g
const fontGroups = {}   // ALIAS -> Map(stack -> Set(files))
for (const f of files) {
  const src = readFileSync(f,'utf8')
  let m; FONT_RE.lastIndex = 0
  while ((m = FONT_RE.exec(src))) {
    const [, alias, stack] = m
    if (!/serif|sans-serif|monospace|PingFang|Songti|楷|黑|SimSun|Georgia|Helvetica|Courier|Didot|Bodoni|Times|YaHei|Hiragino|Menlo|Consolas|KaiTi|STKaiti/.test(stack)) continue
    let g = fontGroups[alias]
    if (!g) { g = new Map(); fontGroups[alias] = g }
    let set = g.get(stack)
    if (!set) { set = new Set(); g.set(stack, set) }
    set.add(rel(f))
  }
}

// ---------- 2. 写死 hex（绕过 colors token） ----------
const HEX_RE = /color\s*:\s*['"]#([0-9A-Fa-f]{3,8})['"]/g
const TOKEN_COLOR_RE = /color\s*:\s*\{\s*\$t\s*:/
const hexByFile = {}
let totalHex = 0, totalTokenColor = 0
for (const f of files) {
  const src = readFileSync(f,'utf8')
  const hf = (src.match(HEX_RE)||[]).length
  const tf = (src.match(TOKEN_COLOR_RE)||[]).length
  totalHex += hf; totalTokenColor += tf
  if (hf) hexByFile[rel(f)] = hf
}

// ---------- 3. 几何风险：按元素块解析 ----------
function splitElements(src){
  const out = []
  const re = /id:\s*['"]([^'"]+)['"]/g
  const idx = []
  let m; while ((m = re.exec(src))) idx.push(m.index)
  for (let i=0;i<idx.length;i++){
    const start = idx[i]
    const end = i+1<idx.length ? idx[i+1] : src.length
    const chunk = src.slice(start, end)
    const id = chunk.match(/id:\s*['"]([^'"]+)['"]/)?.[1] || '?'
    const type = chunk.match(/type:\s*['"](text|shape|image|overlay)['"]/)?.[1]
    if (!type) continue
    const num = (r)=>{ const mm=chunk.match(r); return mm?parseFloat(mm[1]):NaN }
    const x=num(/x:\s*(-?\d+(?:\.\d+)?)/), y=num(/y:\s*(-?\d+(?:\.\d+)?)/)
    const w=num(/width:\s*(-?\d+(?:\.\d+)?)/), h=num(/height:\s*(-?\d+(?:\.\d+)?)/)
    const fs=num(/fontSize:\s*(-?\d+(?:\.\d+)?)/)
    const op=chunk.match(/opacity:\s*(\d*\.?\d+)/)?.[1]!=null?parseFloat(chunk.match(/opacity:\s*(\d*\.?\d+)/)[1]):1
    const content=(chunk.match(/content:\s*['"]([^'"]*)['"]/)||[])[1]||''
    const hasLH=/lineHeight:\s*(\d|\{)/.test(chunk)
    out.push({id,type,x,y,w,h,fs,op,content,hasLH})
  }
  return out
}
const decode = (s)=> s.replace(/\\u([0-9a-fA-F]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\'/g,"'").replace(/\\n/g,'\n')
const EDGE = 56
const edgeHits = [], overflowHits = [], faintGhost = [], faintBorder = [], noLH = [], marginSpread = []
let nText=0, nEls=0
for (const f of files) {
  const rel2 = rel(f)
  const els = splitElements(readFileSync(f,'utf8'))
  if (!els.length) continue
  const canvasW = Math.max(...els.map(e=> (e.x||0)+(e.w||0)))
  const lefts = els.filter(e=>e.type==='text'&&e.x!=null&&e.x>=0).map(e=>e.x)
  if (lefts.length){ const spread=Math.max(...lefts)-Math.min(...lefts); if (spread>90) marginSpread.push({rel:rel2,spread:Math.round(spread),min:Math.round(Math.min(...lefts)),max:Math.round(Math.max(...lefts))}) }
  for (const e of els) {
    nEls++
    if (e.x==null||e.w==null) continue
    const right = e.x + e.w
    if (e.type==='text') {
      nText++
      if (e.x < EDGE || right > canvasW - EDGE) edgeHits.push({rel:rel2,id:e.id,x:Math.round(e.x),right:Math.round(right),cw:Math.round(canvasW)})
      const content = decode(e.content)
      if (content.length>2) {
        const cjk=(content.match(/[一-鿿]/g)||[]).length
        const other=content.length-cjk
        const est=e.fs*(cjk*1.0+other*0.56)
        const multiline = content.includes('\n')
        const vertical = cjk>0 && e.w < e.fs*2.2   // 窄列竖排，跳过
        if (!multiline && !vertical && est > e.w*1.12) overflowHits.push({rel:rel2,id:e.id,fs:Math.round(e.fs),est:Math.round(est),w:Math.round(e.w),content:content.slice(0,22)})
        if (multiline && !e.hasLH) noLH.push({rel:rel2,id:e.id})
      }
      if (e.fs>=34){ if (e.op<0.12) faintGhost.push({rel:rel2,id:e.id,fs:Math.round(e.fs),op:e.op}); else if (e.op<=0.5) faintBorder.push({rel:rel2,id:e.id,fs:Math.round(e.fs),op:e.op}) }
    }
  }
}

// ---------- 输出 ----------
const topHex = Object.entries(hexByFile).sort((a,b)=>b[1]-a[1]).slice(0,15)
const rpt = []
rpt.push('# 设计感量化扫描报告')
rpt.push('')
rpt.push(`模板文件数：${files.length}　元素总数(含模板根)：${nEls}　文本元素：${nText}`)
rpt.push(`画布基准：1000×1000（注：9:16 等纵向模板 bottom margin 阈值未修正，可能少量误报，需人工复核）`)
rpt.push('')
rpt.push('## A. 字体栈漂移（同名别名 → 不同字体栈）')
for (const [alias, m] of Object.entries(fontGroups).sort((a,b)=>b[1].size-a[1].size)) {
  if (m.size<2) continue
  rpt.push(`- **${alias}**：${m.size} 种栈`)
  for (const [stack, fs2] of m) rpt.push(`    - \`${stack}\`  ×${fs2.size} 文件`)
}
rpt.push('')
rpt.push('## B. 写死 hex（绕过 colors token）')
rpt.push(`- 全库 \`color:'#...'\` 共 ${totalHex} 处；\`color:{\$t}\` token 用法 ${totalTokenColor} 处。`)
rpt.push(`- 写死 hex 最多的文件（Top15）：`)
for (const [f,c] of topHex) rpt.push(`    - ${f}：${c}`)
rpt.push('')
rpt.push('## D. 边距不一致（同一模板内文本左边界跨度 > 90px，版心不齐）')
rpt.push(`- 命中 ${marginSpread.length} 个文件（节选前 20）：`)
for (const e of marginSpread.slice(0,20)) rpt.push(`    - ${e.rel}  左边界跨度 ${e.spread}px（最小 ${e.min} → 最大 ${e.max}）`)
rpt.push('')
rpt.push('## D2. 文本贴边（文本元素越出安全边距 '+EDGE+'，按文件推断画布）')
rpt.push(`- 候选 ${edgeHits.length} 处（节选前 25，需人工复核是否为有意出血/竖排）：`)
for (const e of edgeHits.slice(0,25)) rpt.push(`    - ${e.rel} :: ${e.id}  x=${e.x} right=${e.right} (画布W≈${e.cw})`)
rpt.push('')
rpt.push('## E. 低透明度大字——幽灵/装饰字（op<0.12，多为有意背景字，仅供参考）')
rpt.push(`- 候选 ${faintGhost.length} 处（节选前 15）：`)
for (const e of faintGhost.slice(0,15)) rpt.push(`    - ${e.rel} :: ${e.id}  fs=${e.fs} op=${e.op}`)
rpt.push('')
rpt.push('## E2. 低透明度大字——临界（fs≥34 且 0.12≤op≤0.5，主信息可能偏虚，重点复核）')
rpt.push(`- 候选 ${faintBorder.length} 处（节选前 25）：`)
for (const e of faintBorder.slice(0,25)) rpt.push(`    - ${e.rel} :: ${e.id}  fs=${e.fs} op=${e.op}`)
rpt.push('')
rpt.push('## F. 文字单行溢出风险（估算宽度 > 盒宽×1.12，已跳过竖排窄列/转义/短串）')
rpt.push(`- 候选 ${overflowHits.length} 处（节选前 25，需人工复核是否应换行/加宽）：`)
for (const e of overflowHits.slice(0,25)) rpt.push(`    - ${e.rel} :: ${e.id}  fs=${e.fs} est=${e.est}>w=${e.w}  "${e.content}"`)
rpt.push('')
rpt.push('## G. 多行文本缺 lineHeight（行距不一致风险）')
rpt.push(`- 候选 ${noLH.length} 处（节选前 20）：`)
for (const e of noLH.slice(0,20)) rpt.push(`    - ${e.rel} :: ${e.id}`)
rpt.push('')
const out = rpt.join('\n')
writeFileSync('scripts/scan-design-report.md', out)
console.log(out)
console.log(`\n[已写出 scripts/scan-design-report.md]`)
