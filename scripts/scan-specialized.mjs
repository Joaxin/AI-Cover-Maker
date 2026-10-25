// 扫描模板：统计每个模板"写死不可改的文字"占比
// 判定：text 元素若 editable 字段不含 content:true → 其 content 视为"烤死文字"
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'src/core/templates'
const SKIP = new Set(['_fx', 'knowledge/_decor.ts', 'acg/_decor.ts'])

function walk(dir) {
  const out = []
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) out.push(...walk(p))
    else if (p.endsWith('.ts')) out.push(p)
  }
  return out
}

// 从元素对象文本里取 content 字符串
function extractContent(objStr) {
  // 单引号（含 \' 转义）
  let m = objStr.match(/content:\s*'([^'\\]*(?:\\.[^'\\]*)*)'/)
  if (m) return m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\')
  // 反引号模板
  m = objStr.match(/content:\s*`([^`]*)`/)
  if (m) return m[1]
  // 双引号
  m = objStr.match(/content:\s*"([^"]*)"/)
  if (m) return m[1]
  return null
}

// 该 text 元素 content 是否可编辑
function isContentEditable(objStr) {
  // 找 editable 子对象
  const idx = objStr.indexOf('editable')
  if (idx === -1) return false
  // 从 editable 后截取一个平衡 {...}
  let i = objStr.indexOf('{', idx)
  if (i === -1) return false
  let depth = 0, j = i
  for (; j < objStr.length; j++) {
    if (objStr[j] === '{') depth++
    else if (objStr[j] === '}') { depth--; if (depth === 0) break }
  }
  const editableObj = objStr.slice(i, j + 1)
  // editable 里含 content: true 才算内容可改（color/position only 不算）
  return /content:\s*true/.test(editableObj)
}

// 把 elements 数组文本切成单个元素对象（顶层 { } 配平）
function splitElements(elementsText) {
  const els = []
  let depth = 0, start = -1
  for (let i = 0; i < elementsText.length; i++) {
    const c = elementsText[i]
    if (c === '{') {
      if (depth === 0) start = i
      depth++
    } else if (c === '}') {
      depth--
      if (depth === 0 && start !== -1) {
        els.push(elementsText.slice(start, i + 1))
        start = -1
      }
    }
  }
  return els
}

// 取文件里所有模板的 name + 其 elements 数组文本
function parseTemplates(fileText) {
  const result = []
  // 模板名
  const nameRe = /name:\s*'([^']*)'/g
  // 找每个 elements: [ ... ] 块（顶层 [ ] 配平），按出现顺序
  const elementsBlocks = []
  let i = 0
  while (i < fileText.length) {
    if (fileText.startsWith('elements:', i)) {
      let k = i + 'elements:'.length
      while (k < fileText.length && fileText[k] !== '[') k++
      if (k >= fileText.length) break
      let depth = 0, j = k
      for (; j < fileText.length; j++) {
        if (fileText[j] === '[') depth++
        else if (fileText[j] === ']') { depth--; if (depth === 0) break }
      }
      elementsBlocks.push(fileText.slice(k, j + 1))
      i = j + 1
    } else {
      i++
    }
  }
  // 收集每个模板 name（与 elements 块按顺序配对：name 在 elements 之前）
  const nameMatches = [...fileText.matchAll(/name:\s*'([^']*)'/g)]
  for (let t = 0; t < elementsBlocks.length; t++) {
    const nm = nameMatches[t] ? nameMatches[t][1] : `(模板${t})`
    result.push({ name: nm, elementsText: elementsBlocks[t] })
  }
  return result
}

const files = walk(ROOT).filter(f => !SKIP.has(f.replace(ROOT + '/', '')))
const rows = []
for (const f of files) {
  const text = readFileSync(f, 'utf8')
  const tmpls = parseTemplates(text)
  for (const tmpl of tmpls) {
    const els = splitElements(tmpl.elementsText)
    let textCount = 0, editableCount = 0
    const baked = []
    for (const el of els) {
      if (!/type:\s*'text'/.test(el)) continue
      textCount++
      const c = extractContent(el)
      if (isContentEditable(el)) editableCount++
      else if (c && c.trim()) baked.push(c.trim())
    }
    const bakedRatio = textCount ? (textCount - editableCount) / textCount : 0
    rows.push({
      file: f.replace(ROOT + '/', ''),
      name: tmpl.name,
      textCount,
      editableCount,
      bakedCount: baked.length,
      bakedRatio,
      baked
    })
  }
}

// 输出：烤死文字占比高、或烤死文字本身是"成句/成词"的模板
rows.sort((a, b) => b.bakedRatio - a.bakedRatio || b.bakedCount - a.bakedCount)
console.log('=== 烤死(不可改)文字占比 TOP（含写死句子/词）===')
for (const r of rows) {
  if (r.bakedCount === 0) continue
  const notable = r.baked.filter(s => s.length >= 2)
  if (notable.length === 0) continue
  console.log(`\n[${r.bakedRatio.toFixed(2)}] ${r.file} :: ${r.name}`)
  console.log(`   文字${r.textCount} 可改${r.editableCount} 烤死${r.bakedCount}`)
  console.log(`   烤死词: ${notable.slice(0, 12).join(' | ')}`)
}
console.log('\n=== 汇总 ===')
console.log('模板总数:', rows.length)
console.log('含烤死文字的模板数:', rows.filter(r => r.bakedCount > 0).length)
console.log('烤死占比>=0.5 的模板数:', rows.filter(r => r.bakedRatio >= 0.5 && r.textCount > 0).length)
