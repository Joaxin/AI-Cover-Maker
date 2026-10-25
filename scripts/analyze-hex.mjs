// scripts/analyze-hex.mjs
// Categorize the 89 hardcoded `color:'#hex'` literals:
//  - value (white/near-white, black/near-black, colored)
//  - enclosing element type (text vs shape/overlay/image)
//  - whether the template's own tokens.colors already has a token with that exact hex
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = 'src/core/templates'
function walk(dir) {
  const out = []
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    const s = statSync(p)
    if (s.isDirectory()) out.push(...walk(p))
    else if (e.endsWith('.ts')) out.push(p)
  }
  return out
}
const files = walk(ROOT)

// normalize hex: #RGB / #RRGGBB -> #rrggbb lowercase
function normHex(h) {
  h = h.trim().toLowerCase()
  if (/^#[0-9a-f]{3}$/.test(h)) {
    const [r, g, b] = [h[1], h[2], h[3]]
    return `#${r}${r}${g}${g}${b}${b}`
  }
  return h
}

// Extract tokens.colors default map from a file's text (rough, but enough)
function getColorTokens(text) {
  const map = new Map() // hex -> [tokenNames]
  // match tokens: { colors: { key: { label:.., default: '#hex' ... } } }
  const re = /colors\s*:\s*\{([\s\S]*?)\}/g
  let m
  while ((m = re.exec(text))) {
    const block = m[1]
    const keyRe = /(\w+)\s*:\s*\{\s*label\s*:\s*[^,]*,\s*default\s*:\s*'(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))'/g
    let k
    while ((k = keyRe.exec(block))) {
      const name = k[1]
      const hex = normHex(k[2])
      if (!map.has(hex)) map.set(hex, [])
      map.get(hex).push(name)
    }
  }
  return map
}

// Find every `color: '#hex'` literal (text color) and its enclosing element id/type.
// We parse element objects that contain `id:` and `type:` near the color.
function findColorHexes(text) {
  const hits = []
  // iterate by scanning element-ish blocks. Simple approach: split on '{ id:'
  const idRe = /\{\s*id\s*:\s*'([^']+)'[^}]*?type\s*:\s*'(text|shape|image|overlay)'/g
  // Actually easier: find each `color: '#hex'` then backtrack to nearest preceding id/type.
  const colorRe = /color\s*:\s*'(#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}))'/g
  let c
  while ((c = colorRe.exec(text))) {
    const hex = normHex(c[1])
    const start = c.index
    const before = text.slice(0, start)
    // find nearest preceding `id:` and `type:`
    const idMatch = before.match(/id\s*:\s*'([^']+)'\s*,[^}]*$/)
    const typeMatch = before.match(/type\s*:\s*'(text|shape|image|overlay)'\s*,[^}]*$/)
    // also detect if inside border: { color
    const borderCtx = /border\s*:\s*\{[^}]*color\s*:\s*'$/.test(before.slice(-120))
    hits.push({
      hex,
      id: idMatch ? idMatch[1] : '(unknown)',
      type: typeMatch ? typeMatch[1] : '(unknown)',
      isBorder: borderCtx
    })
  }
  return hits
}

const summary = { total: 0, byValue: {}, byType: {}, borderCount: 0, matchesToken: 0, noToken: 0 }
const details = []
for (const f of files) {
  const text = readFileSync(f, 'utf8')
  const tokens = getColorTokens(text)
  const hits = findColorHexes(text)
  for (const h of hits) {
    summary.total++
    const rel = f.replace(/^src[\\/]core[\\/]templates[\\/]/, '')
    if (h.isBorder) summary.borderCount++
    const matched = tokens.get(h.hex)
    if (matched) { summary.matchesToken++; } else { summary.noToken++ }
    details.push({ rel, id: h.id, type: h.type, hex: h.hex, isBorder: h.isBorder, matched: matched ? matched.join(',') : '' })
  }
}

// categorize value
function cat(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  if (lum >= 0.92) return 'white/near-white'
  if (lum <= 0.12) return 'black/near-black'
  return 'colored'
}

const byFile = {}
for (const d of details) {
  const c = cat(d.hex)
  summary.byValue[c] = (summary.byValue[c] || 0) + 1
  summary.byType[d.type] = (summary.byType[d.type] || 0) + 1
  if (!byFile[d.rel]) byFile[d.rel] = { total: 0, white: 0, colored: 0, matched: 0 }
  byFile[d.rel].total++
  if (c === 'white/near-white') byFile[d.rel].white++
  else byFile[d.rel].colored++
  if (d.matched) byFile[d.rel].matched++
}

console.log('=== SUMMARY ===')
console.log('total color:#hex literals:', summary.total)
console.log('by value category:', summary.byValue)
console.log('by element type:', summary.byType)
console.log('border.color (structural) count:', summary.borderCount)
console.log('exact-match existing token:', summary.matchesToken, '| no matching token:', summary.noToken)
console.log()
console.log('=== PER FILE (white/near-white = contrast colors; colored = possibly themeable) ===')
for (const [rel, s] of Object.entries(byFile).sort((a, b) => b[1].total - a[1].total)) {
  console.log(`${rel.padEnd(40)} total=${s.total} white=${s.white} colored=${s.colored} matchedToken=${s.matched}`)
}
console.log()
console.log('=== COLORED (possibly themeable) DETAIL ===')
for (const d of details) {
  if (cat(d.hex) === 'colored') {
    console.log(`${d.rel} :: ${d.id} (${d.type}) ${d.hex} matched=[${d.matched}]${d.isBorder ? ' [border]' : ''}`)
  }
}
console.log()
console.log('=== WHITE/BLACK (contrast/structural) DETAIL ===')
for (const d of details) {
  const c = cat(d.hex)
  if (c !== 'colored') {
    console.log(`${d.rel} :: ${d.id} (${d.type}) ${d.hex} [${c}]${d.isBorder ? ' [border]' : ''}`)
  }
}
