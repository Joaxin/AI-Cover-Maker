// tests/recentPrefs.test.ts —— 最近使用颜色/字体（src/utils/prefs.ts）+ shadow:null 烘焙删键
import { describe, it, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  pushRecentColor, pushRecentFont, recordRecentColor, recordRecentFont, loadPrefs,
  RECENT_COLOR_LIMIT, RECENT_FONT_LIMIT,
} from '../src/utils/prefs'
import { bakeTemplate } from '../src/utils/bakeTemplate'

describe('pushRecentColor / pushRecentFont', () => {
  it('新值顶到最前，重复应用只保留一份且移到最前', () => {
    let list: string[] = []
    list = pushRecentColor(list, '#ff0000')
    list = pushRecentColor(list, '#00ff00')
    list = pushRecentColor(list, '#ff0000')
    assert.deepEqual(list, ['#ff0000', '#00ff00'])
  })
  it('颜色去重大小写不敏感，保留最新写法', () => {
    assert.deepEqual(pushRecentColor(['#FF0000', '#00ff00'], '#ff0000'), ['#ff0000', '#00ff00'])
  })
  it('颜色上限 12、字体上限 6，超限截尾', () => {
    let colors: string[] = []
    for (let i = 0; i < 20; i++) colors = pushRecentColor(colors, `#0000${String(i).padStart(2, '0')}`)
    assert.equal(colors.length, RECENT_COLOR_LIMIT)
    assert.equal(colors[0], '#000019')
    let fonts: string[] = []
    for (let i = 0; i < 10; i++) fonts = pushRecentFont(fonts, `Font${i}, sans-serif`)
    assert.equal(fonts.length, RECENT_FONT_LIMIT)
    assert.equal(fonts[0], 'Font9, sans-serif')
  })
  it('空值不记录，字体 trim 后去重', () => {
    assert.deepEqual(pushRecentColor(['#111111'], '  '), ['#111111'])
    assert.deepEqual(pushRecentFont(['Georgia, serif'], ' Georgia, serif '), ['Georgia, serif'])
  })
  it('不修改入参列表', () => {
    const orig = ['#111111']
    pushRecentColor(orig, '#222222')
    assert.deepEqual(orig, ['#111111'])
  })
})

describe('recordRecent* 持久化（prefs 键）', () => {
  const store = new Map<string, string>()
  beforeEach(() => {
    store.clear()
    ;(globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => { store.set(k, v) },
      removeItem: (k: string) => { store.delete(k) },
    }
  })
  afterEach(() => { delete (globalThis as any).localStorage })

  it('记录后 loadPrefs 读回同一列表，且不冲掉其它 prefs', () => {
    recordRecentColor('#123456')
    recordRecentColor('#abcdef')
    recordRecentFont('Georgia, serif')
    const p = loadPrefs()
    assert.deepEqual(p.recentColors, ['#abcdef', '#123456'])
    assert.deepEqual(p.recentFonts, ['Georgia, serif'])
    assert.equal(p.tile, 'md')
  })
  it('读盘清洗：脏数据（非字符串/空/重复/超限）被过滤', () => {
    store.set('cover-maker.prefs', JSON.stringify({
      recentColors: ['#FF0000', '#ff0000', '', 42, null, '#00ff00'],
      recentFonts: 'not-a-list',
    }))
    const p = loadPrefs()
    assert.deepEqual(p.recentColors, ['#FF0000', '#00ff00'])
    assert.deepEqual(p.recentFonts, [])
  })
})

describe('shadow 关闭（override 写 null）烘焙', () => {
  it('bakeTemplate 把 shadow:null 烙成删键，不留非法 schema', () => {
    const tpl: any = {
      id: 't', name: 't', category: 'x', version: '1', thumbnail: '',
      canvas: { virtualWidth: 100, virtualHeight: 100, defaultWidth: 100, defaultHeight: 100, backgroundColor: '#fff' },
      elements: [{
        id: 'a', type: 'text', content: 'hi', x: 0, y: 0, width: 50, height: 20,
        shadow: { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0,0,0,0.35)' },
      }],
    }
    const baked = bakeTemplate(tpl, 'seed', { elements: { a: { shadow: null } } } as any)
    assert.equal('shadow' in baked.elements[0], false)
    // 未关阴影时原样保留
    const kept = bakeTemplate(tpl, 'seed', {})
    assert.deepEqual((kept.elements[0] as any).shadow, { offsetX: 0, offsetY: 4, blur: 12, color: 'rgba(0,0,0,0.35)' })
  })
})
