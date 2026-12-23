// tests/bundledFonts.test.ts —— 内置 OFL 字体接入（src/fonts/bundledFonts.ts + fontRegistry）
// 钉住：@font-face 懒加载声明、单字重防合成加粗、注册表 6 条、字体文件与许可证齐全、
// 思源黑/宋 unicode-range 分片（core/rest 不重不漏、合计等于原子集 4217 字、
// 全部模板文案 ⊆ core——v2 漏扫模板致 54 份模板 64 字落 rest，v3 起逐模板断言防再漏）。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  BUNDLED_FONT_FACES,
  BUNDLED_FONT_FAMILIES,
  COVER_SANS_STACK,
  bundledFontFaceCss,
  isBundledFontStack,
  parseFontFamilies,
  selectBundledFontFaces
} from '../src/fonts/bundledFonts'
import { FONT_REGISTRY, classifyFont } from '../src/utils/fontRegistry'

const parseRange = (range: string): Set<number> => {
  const cps = new Set<number>()
  for (const part of range.split(',')) {
    const m = part.match(/^U\+([0-9A-F]+)(?:-([0-9A-F]+))?$/)
    assert.ok(m, part)
    const lo = parseInt(m[1], 16)
    const hi = m[2] ? parseInt(m[2], 16) : lo
    for (let cp = lo; cp <= hi; cp++) cps.add(cp)
  }
  return cps
}

/** 分片两串 range 解析为 core/rest 码位集（core 大、rest 小，按体积排序识别） */
const shardSets = (): { core: Set<number>; rest: Set<number> } => {
  const ranges = [...new Set(BUNDLED_FONT_FACES.filter(f => f.unicodeRange).map(f => f.unicodeRange as string))]
  const [core, rest] = ranges.map(parseRange).sort((a, b) => b.size - a.size)
  return { core, rest }
}

describe('bundledFonts', () => {
  it('@font-face 全部 swap 懒加载，单字重声明 100 900 防合成加粗', () => {
    const css = bundledFontFaceCss('/')
    assert.equal(css.match(/@font-face/g)?.length, BUNDLED_FONT_FACES.length)
    assert.equal(css.match(/font-display: swap/g)?.length, BUNDLED_FONT_FACES.length)
    for (const face of BUNDLED_FONT_FACES) {
      assert.ok(css.includes(`url('/fonts/${face.file}')`), face.file)
      if (face.family !== 'CoverSansSC') {
        assert.equal(face.weight, '100 900', face.family)
      }
    }
    // 思源黑两档真实字重各自声明（每档 core/rest 两片）
    assert.deepEqual(
      BUNDLED_FONT_FACES.filter(f => f.family === 'CoverSansSC').map(f => f.weight),
      ['700', '700', '900', '900']
    )
    // 子路径部署：baseUrl 前缀生效
    assert.ok(bundledFontFaceCss('/cover/').includes("url('/cover/fonts/cover-sans-sc-900-core.v6.woff2')"))
  })

  it('思源黑/宋分片：core/rest 不重不漏，合计等于原子集 4217 字', () => {
    const sharded = BUNDLED_FONT_FACES.filter(f => f.unicodeRange)
    // 黑 700/900 + 宋 900 三档 × core/rest 两片；其余 4 款整包不分片
    assert.equal(sharded.length, 6)
    assert.equal(BUNDLED_FONT_FACES.length, 10)
    const ranges = [...new Set(sharded.map(f => f.unicodeRange as string))]
    assert.equal(ranges.length, 2)
    const [core, rest] = ranges.map(parseRange).sort((a, b) => b.size - a.size)
    assert.equal(core.size, 2571)
    assert.equal(rest.size, 1646)
    assert.equal(core.size + rest.size, 4217)
    for (const cp of core) assert.ok(!rest.has(cp), `U+${cp.toString(16)}`)
    // 常用字与 ASCII 在 core，导出/首屏不依赖 rest
    for (const ch of '封面工厂标题设计擦Aa09，。') {
      assert.ok(core.has(ch.codePointAt(0) as number), ch)
    }
    // @font-face CSS 里 unicode-range 描述符随分片一并输出（导出内嵌靠它选片）
    const css = bundledFontFaceCss('/')
    assert.equal(css.match(/unicode-range:/g)?.length, 6)
    // 分片文件名带版本后缀，供 immutable 长缓存
    for (const face of sharded) assert.ok(face.file.endsWith('.v6.woff2'), face.file)
  })

  it('全部模板文案 ⊆ core：逐模板扫描，缩略图/首屏永不触发 rest 下载', async () => {
    const { core, rest } = shardSets()
    const atomic = new Set([...core, ...rest])
    const root = join(process.cwd(), 'src/core/templates')
    const files: string[] = []
    for (const dir of readdirSync(root, { withFileTypes: true })) {
      if (!dir.isDirectory() || dir.name === '_fx') continue
      for (const f of readdirSync(join(root, dir.name))) {
        if (f.endsWith('.ts')) files.push(join(root, dir.name, f))
      }
    }
    const isTpl = (v: unknown): v is Record<string, any> =>
      !!v && typeof v === 'object' && typeof (v as any).id === 'string' && Array.isArray((v as any).elements)
    const byId = new Map<string, Record<string, any>>()
    for (const file of files) {
      const mod = await import(pathToFileURL(file).href) as Record<string, unknown>
      const push = (v: unknown): void => {
        if (Array.isArray(v)) v.forEach(push)
        else if (isTpl(v) && !byId.has(v.id)) byId.set(v.id, v)
      }
      push(mod.default)
      Object.values(mod).forEach(push)
    }
    assert.ok(byId.size >= 424, `模板数 ${byId.size}`)
    // 文案口径：模板名/tags、token label 与字符串型 default/options、preset 名、
    // 元素 content（字面量或 $random 候选）、editable select 候选文案。
    // 原子集外字符（符号/生僻字）按设计回退系统字体或走 SVG 字形，不在此断言内。
    const failures: string[] = []
    for (const t of byId.values()) {
      const strs: string[] = [t.name, ...(t.tags ?? [])]
      for (const p of t.presets ?? []) strs.push(p.name)
      for (const group of Object.values(t.tokens ?? {}) as any[]) {
        for (const def of Object.values(group) as any[]) {
          if (def.label) strs.push(def.label)
          if (typeof def.default === 'string') strs.push(def.default)
          for (const o of def.options ?? []) if (typeof o === 'string') strs.push(o)
        }
      }
      for (const el of t.elements) {
        if (typeof el.content === 'string') strs.push(el.content)
        else if (Array.isArray(el.content?.$random?.options)) {
          strs.push(...el.content.$random.options.filter((x: unknown) => typeof x === 'string'))
        }
        if (el.editable && typeof el.editable === 'object') {
          for (const v of Object.values(el.editable) as any[]) {
            if (v && typeof v === 'object' && Array.isArray(v.options)) {
              strs.push(...v.options.filter((x: unknown) => typeof x === 'string'))
            }
          }
        }
      }
      const missing = new Set<string>()
      for (const s of strs) {
        for (const ch of s) {
          const cp = ch.codePointAt(0) as number
          if (atomic.has(cp) && !core.has(cp)) missing.add(ch)
        }
      }
      if (missing.size) failures.push(`${t.id}「${t.name}」缺 ${[...missing].join('')}`)
    }
    assert.deepEqual(failures, [], `模板文案落 rest（需重算 core 字集并升分片版本）：\n${failures.join('\n')}`)
  })

  it('6 款字体文件与 OFL 许可证原文都在 public/fonts 下', () => {
    assert.equal(BUNDLED_FONT_FAMILIES.length, 6)
    for (const face of BUNDLED_FONT_FACES) {
      const path = join(process.cwd(), 'public/fonts', face.file)
      assert.ok(existsSync(path) && statSync(path).size > 100_000, face.file)
    }
    for (const license of [
      'NotoSansSC-OFL.txt', 'NotoSerifSC-OFL.txt', 'SmileySans-OFL.txt',
      'LXGWWenKai-OFL.txt', 'ZCOOLKuaiLe-OFL.txt', 'MaShanZheng-OFL.txt'
    ]) {
      assert.ok(existsSync(join(process.cwd(), 'public/fonts/LICENSES', license)), license)
    }
  })

  it('内嵌选片：文本全在 core 时不取 rest，含 rest 字时两片都取', () => {
    // 凤凰在 rest 字集（源码文案未用到的 GB2312 一级字；鹤已随 v5 入 core）
    const coreOnly = selectBundledFontFaces(['CoverSansSC'], '封面工厂标题 Aa09')
    assert.deepEqual(coreOnly.map(f => f.file), [
      'cover-sans-sc-700-core.v6.woff2', 'cover-sans-sc-900-core.v6.woff2'
    ])
    const withRest = selectBundledFontFaces(['CoverSansSC', 'CoverSerifSC'], '封面凤凰')
    assert.equal(withRest.length, 6)
    assert.ok(withRest.some(f => f.file.includes('-rest.')))
    // 整包字体不分片、用到的族全取；没用到的族不取；空族返回空
    assert.deepEqual(
      selectBundledFontFaces(['CoverDisplay'], '封面').map(f => f.file),
      ['cover-display.woff2']
    )
    assert.deepEqual(selectBundledFontFaces([], '封面'), [])
    assert.deepEqual(selectBundledFontFaces(['PingFang SC'], '封面'), [])
  })

  it('回退栈首位是内置族、末位是 generic，缺字能落到系统字体', () => {
    assert.equal(parseFontFamilies(COVER_SANS_STACK)[0], 'CoverSansSC')
    assert.ok(isBundledFontStack(COVER_SANS_STACK))
    assert.ok(!isBundledFontStack("'PingFang SC', sans-serif"))
    // 回退位含 CoverSansSC 的展示栈也算内置（option 预览会触发下载）
    assert.ok(isBundledFontStack("'CoverDisplay', 'CoverSansSC', sans-serif"))
  })

  it('注册表含 6 条内置字体且归类正确', () => {
    const bundled = FONT_REGISTRY.filter(f => f.label.includes('（内置）'))
    assert.equal(bundled.length, 6)
    for (const entry of bundled) {
      assert.ok(isBundledFontStack(entry.stack), entry.label)
      assert.equal(classifyFont(entry.stack), entry.category, entry.label)
    }
  })
})
