// tests/useHistory.test.ts —— 历史栈条数 + 字节双上限（src/composables/useHistory.ts）
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ref } from 'vue'
import { useHistory } from '../src/composables/useHistory'

function makeHistory() {
  const deps = {
    overrides: ref<any>({}),
    tokenOverrides: ref<Record<string, any>>({}),
    seed: ref<string | number>('s0'),
    canvasRatio: ref('1:1'),
    pendingRatio: ref('1:1'),
    ratioAlgorithm: ref<'expand' | 'crop' | 'scale'>('crop'),
    designSize: ref({ w: 1000, h: 1000 }),
    ratioAnchor: ref({ x: 0.5, y: 0.5 }),
    rescaleGuides: () => {},
    fitScreen: () => {},
  }
  const api = useHistory(deps as any)
  // watcher 的防抖定时器在微任务后才排上，等一拍再清掉，免得拖住测试进程
  const cleanup = async () => {
    await new Promise((r) => setTimeout(r, 0))
    api.resumeHistory()
  }
  return { deps, api, cleanup }
}

describe('useHistory 字节上限', () => {
  it('普通小快照只受 120 步条数上限，行为不变', async () => {
    const { deps, api, cleanup } = makeHistory()
    for (let i = 0; i < 130; i++) {
      deps.seed.value = `s${i}`
      api.pushHistory()
    }
    assert.equal(api.history.value.length, 120)
    assert.equal(api.historyIndex.value, 119)
    assert.equal(api.history.value[119].seed, 's129')
    assert.equal(api.history.value[0].seed, 's10')
    await cleanup()
  })

  it('含大图快照超总字符预算时从最旧淘汰，至少保留最近 10 步且可撤销', async () => {
    const { deps, api, cleanup } = makeHistory()
    const big = 'x'.repeat(4_000_000) // 每份快照约 4M 字符，12 份约 48M > 32M 预算
    for (let i = 0; i < 12; i++) {
      deps.overrides.value = { elements: { img: { src: `${big}${i}` } } }
      api.pushHistory()
    }
    assert.equal(api.history.value.length, 10) // 预算只够约 8 份，但保底 10 步
    assert.equal(api.historyIndex.value, 9)
    assert.ok(api.history.value[9].overrides.elements.img.src.endsWith('11'))
    assert.ok(api.history.value[0].overrides.elements.img.src.endsWith('2'))
    api.undo()
    assert.equal(api.historyIndex.value, 8)
    assert.ok(deps.overrides.value.elements.img.src.endsWith('10'))
    await cleanup()
  })

  it('单份快照再大也不淘汰到保底步数以下', async () => {
    const { deps, api, cleanup } = makeHistory()
    const big = 'y'.repeat(12_000_000) // 3 份约 36M 字符，已超预算
    for (let i = 0; i < 3; i++) {
      deps.overrides.value = { elements: { img: { src: `${big}${i}` } } }
      api.pushHistory()
    }
    assert.equal(api.history.value.length, 3)
    await cleanup()
  })
})
