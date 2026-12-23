// tests/templateLoader.test.ts —— 模板按需加载器（src/core/templateLoader.ts）
// import.meta.glob 在 node 下不可用，这里注入假的「路径 → 加载函数」映射测纯逻辑：
// 分类隔离、缓存/并发去重、顺序、丢弃语义、错放处理、失败重试。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createTemplateLoader, createBackgroundLoader, extractTemplates } from '../src/core/templateLoader'
import type { Template } from '../src/types/types'

function tpl(id: string, category: string): Template {
  return { id, name: id, category, elements: [] } as unknown as Template
}

/** 造一个计数加载函数：mod 为模块导出对象；delayMs 模拟慢 chunk */
function file(mod: Record<string, unknown>, delayMs = 0) {
  const fn = async () => {
    fn.calls++
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs))
    return mod
  }
  fn.calls = 0
  return fn
}

function makeLoader(files: Record<string, ReturnType<typeof file>>, categories = ['minimal', 'tech']) {
  const warnings: string[] = []
  const loader = createTemplateLoader({ files, categories, warn: (m) => warnings.push(m) })
  return { loader, warnings }
}

describe('extractTemplates', () => {
  it('default 与具名导出都收、数组展开、同文件 id 去重、非模板忽略', () => {
    const a = tpl('a', 'minimal')
    const mod = { default: a, list: [tpl('b', 'minimal'), a], helper: { not: 'tpl' }, n: 42 }
    assert.deepEqual(extractTemplates(mod).map((t) => t.id), ['a', 'b'])
  })
})

describe('loadByCategory', () => {
  it('只加载该分类目录的文件，不碰其他分类', async () => {
    const minimal = file({ default: [tpl('m1', 'minimal')] })
    const tech = file({ default: [tpl('t1', 'tech')] })
    const { loader } = makeLoader({
      './templates/minimal/a.ts': minimal,
      './templates/tech/b.ts': tech,
    })
    const got = await loader.loadByCategory('minimal')
    assert.deepEqual(got.map((t) => t.id), ['m1'])
    assert.equal(minimal.calls, 1)
    assert.equal(tech.calls, 0)
  })

  it('缓存 + 并发去重：并发与重复调用只加载一次，返回同一数组', async () => {
    const f = file({ default: [tpl('m1', 'minimal')] }, 10)
    const { loader } = makeLoader({ './templates/minimal/a.ts': f })
    const [r1, r2] = await Promise.all([loader.loadByCategory('minimal'), loader.loadByCategory('minimal')])
    const r3 = await loader.loadByCategory('minimal')
    assert.equal(f.calls, 1)
    assert.equal(r1, r2)
    assert.equal(r1, r3)
  })

  it('分类内顺序：文件路径字典序（与注入顺序无关），文件内保持导出序', async () => {
    const { loader } = makeLoader({
      './templates/minimal/z.ts': file({ default: [tpl('z1', 'minimal'), tpl('z2', 'minimal')] }),
      './templates/minimal/a.ts': file({ default: [tpl('a1', 'minimal')] }),
      './templates/minimal/m.ts': file({ default: [tpl('m1', 'minimal')] }),
    })
    const got = await loader.loadByCategory('minimal')
    assert.deepEqual(got.map((t) => t.id), ['a1', 'm1', 'z1', 'z2'])
  })

  it('未注册分类返回空数组且不加载任何文件', async () => {
    const f = file({ default: [tpl('x1', 'nope')] })
    const { loader } = makeLoader({ './templates/nope/a.ts': f })
    assert.deepEqual(await loader.loadByCategory('nope'), [])
    assert.equal(f.calls, 0)
  })

  it('注册分类无目录时返回空数组', async () => {
    const { loader } = makeLoader({})
    assert.deepEqual(await loader.loadByCategory('minimal'), [])
  })
})

describe('丢弃语义（与旧 eager 版一致）', () => {
  it('category 未注册：丢弃 + warn', async () => {
    const { loader, warnings } = makeLoader({
      './templates/minimal/a.ts': file({ default: [tpl('ok', 'minimal'), tpl('bad', 'typo-cat')] }),
    })
    const got = await loader.loadByCategory('minimal')
    assert.deepEqual(got.map((t) => t.id), ['ok'])
    assert.match(warnings.join('\n'), /category「typo-cat」不在注册表/)
  })

  it('id 撞车：路径序先到先得，后者丢弃 + warn', async () => {
    const { loader, warnings } = makeLoader({
      './templates/minimal/b.ts': file({ default: [tpl('dup', 'minimal')] }),
      './templates/minimal/a.ts': file({ default: [tpl('dup', 'minimal')] }),
    })
    const got = await loader.loadByCategory('minimal')
    assert.equal(got.length, 1)
    assert.equal(loader.getSourcePath('dup'), 'src/core/templates/minimal/a.ts')
    assert.match(warnings.join('\n'), /id「dup」与已入库模板撞车/)
  })

  it('整文件无一入库：额外 warn；纯辅助文件（无模板）不 warn', async () => {
    const { loader, warnings } = makeLoader({
      './templates/minimal/a.ts': file({ default: [tpl('bad', 'typo-cat')] }),
      './templates/minimal/_decor.ts': file({ helper: () => 1 }),
    })
    await loader.loadByCategory('minimal')
    assert.match(warnings.join('\n'), /a\.ts 没有一份模板成功入库/)
    assert.doesNotMatch(warnings.join('\n'), /_decor/)
  })

  it('category 与目录不一致（错放）：不丢，按 category 入库 + warn', async () => {
    const { loader, warnings } = makeLoader({
      './templates/minimal/a.ts': file({ default: [tpl('stray', 'tech'), tpl('m1', 'minimal')] }),
      './templates/tech/b.ts': file({ default: [tpl('t1', 'tech')] }),
    })
    const minimal = await loader.loadByCategory('minimal')
    assert.deepEqual(minimal.map((t) => t.id), ['m1'])
    assert.match(warnings.join('\n'), /与所在目录「minimal」不一致/)
    // 之后加载 tech：错放模板已在 bucket 里，本目录模板追加其后
    const tech = await loader.loadByCategory('tech')
    assert.deepEqual(tech.map((t) => t.id), ['stray', 't1'])
  })

  it('错放模板的目标分类已加载：直接进入已返回的数组', async () => {
    const { loader } = makeLoader({
      './templates/tech/b.ts': file({ default: [tpl('t1', 'tech')] }),
      './templates/minimal/a.ts': file({ default: [tpl('stray', 'tech')] }),
    })
    const tech = await loader.loadByCategory('tech')
    assert.deepEqual(tech.map((t) => t.id), ['t1'])
    await loader.loadByCategory('minimal')
    assert.deepEqual(tech.map((t) => t.id), ['t1', 'stray'])
  })
})

describe('loadAll / getSourcePath', () => {
  it('按注册表顺序拼接（与加载完成顺序无关），且与分类缓存共享', async () => {
    const minimal = file({ default: [tpl('m1', 'minimal')] }, 20) // 故意慢
    const tech = file({ default: [tpl('t1', 'tech')] })
    const { loader } = makeLoader({
      './templates/minimal/a.ts': minimal,
      './templates/tech/b.ts': tech,
    })
    await loader.loadByCategory('tech') // 先缓存 tech
    const all = await loader.loadAll()
    assert.deepEqual(all.map((t) => t.id), ['m1', 't1'])
    assert.equal(tech.calls, 1) // 没重复加载
    assert.equal(minimal.calls, 1)
  })

  it('非注册目录也扫：误放其中的已注册模板不丢', async () => {
    const { loader } = makeLoader({
      './templates/_fx/helper.ts': file({ helper: 1 }),
      './templates/misc/a.ts': file({ default: [tpl('lost', 'tech')] }),
      './templates/tech/b.ts': file({ default: [tpl('t1', 'tech')] }),
    })
    const all = await loader.loadAll()
    assert.deepEqual(all.map((t) => t.id).sort(), ['lost', 't1'])
  })

  it('getSourcePath：未加载返回 null，加载后返回源路径', async () => {
    const { loader } = makeLoader({
      './templates/minimal/a.ts': file({ default: [tpl('m1', 'minimal')] }),
    })
    assert.equal(loader.getSourcePath('m1'), null)
    await loader.loadByCategory('minimal')
    assert.equal(loader.getSourcePath('m1'), 'src/core/templates/minimal/a.ts')
    assert.equal(loader.getSourcePath('不存在'), null)
  })
})

describe('加载失败', () => {
  it('单个文件失败不拖垮整分类：warn + 其余入库；下次调用只重试失败文件', async () => {
    let fail = true
    const flaky = async () => {
      flaky.calls++
      if (fail) throw new Error('chunk 404')
      return { default: [tpl('m2', 'minimal')] }
    }
    flaky.calls = 0
    const good = file({ default: [tpl('m1', 'minimal')] })
    const { loader, warnings } = makeLoader({
      './templates/minimal/a.ts': good,
      './templates/minimal/b.ts': flaky,
    })
    const first = await loader.loadByCategory('minimal')
    assert.deepEqual(first.map((t) => t.id), ['m1'])
    assert.match(warnings.join('\n'), /b\.ts 加载失败/)

    fail = false
    const second = await loader.loadByCategory('minimal')
    assert.deepEqual(second.map((t) => t.id), ['m1', 'm2'])
    assert.equal(good.calls, 1) // 已成功文件不重跑
    assert.equal(flaky.calls, 2)
    // 成功后恢复缓存
    await loader.loadByCategory('minimal')
    assert.equal(flaky.calls, 2)
  })
})

describe('createBackgroundLoader（后台补齐：idle 分片 + 限并发 + 插队）', () => {
  const tick = () => new Promise((r) => setTimeout(r, 0))
  /** 手动 idle + 手动 resolve 的加载器，精确控制时序 */
  function harness(concurrency = 2) {
    const started: string[] = []
    const loaded: string[] = []
    const resolvers = new Map<string, (v: string) => void>()
    const idleCbs: Array<(d?: { timeRemaining(): number }) => void> = []
    const loader = createBackgroundLoader<string>(
      (key) => { started.push(key); return new Promise<string>((res) => resolvers.set(key, res)) },
      (key) => { loaded.push(key) },
      { concurrency, scheduleIdle: (cb) => idleCbs.push(cb) },
    )
    const runIdle = (deadline?: { timeRemaining(): number }) => {
      idleCbs.splice(0).forEach((cb) => cb(deadline))
    }
    const finish = async (key: string) => { resolvers.get(key)?.(key); await tick() }
    return { loader, started, loaded, runIdle, finish }
  }

  it('只在 idle 切片启动且守并发上限；完成不立即补位，等下一个 idle', async () => {
    const h = harness(2)
    h.loader.enqueue(['a', 'b', 'c', 'd'])
    assert.deepEqual(h.started, []) // 入队不抢首交互
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'b']) // 并发上限 2
    await h.finish('a')
    assert.deepEqual(h.started, ['a', 'b']) // 完成不补位
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'b', 'c'])
    h.runIdle() // 在飞已满（b、c），idle 不空转启动
    assert.deepEqual(h.started, ['a', 'b', 'c'])
    await h.finish('b'); await h.finish('c')
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'b', 'c', 'd'])
    await h.finish('d')
    await h.loader.done
    assert.deepEqual(h.loaded, ['a', 'b', 'c', 'd'])
  })

  it('idle 额度耗尽时本切片少启动，剩下的留给下一个切片', async () => {
    const h = harness(4)
    h.loader.enqueue(['a', 'b', 'c'])
    let calls = 0
    h.runIdle({ timeRemaining: () => (calls++ === 0 ? 10 : 0) })
    assert.deepEqual(h.started, ['a', 'b'])
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'b', 'c'])
    await h.finish('a'); await h.finish('b'); await h.finish('c')
    await h.loader.done
  })

  it('prioritize 单目标插队：不等 idle、不受并发上限挡、不重复启动', async () => {
    const h = harness(1)
    h.loader.enqueue(['a', 'b', 'c'])
    h.runIdle()
    assert.deepEqual(h.started, ['a'])
    h.loader.prioritize('c') // 用户切到 c，立即加载
    assert.deepEqual(h.started, ['a', 'c'])
    h.loader.prioritize('c') // 已在飞，去重
    h.loader.prioritize('a')
    assert.deepEqual(h.started, ['a', 'c'])
    await h.finish('a'); await h.finish('c')
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'c', 'b'])
    await h.finish('b')
    await h.loader.done
  })

  it('prioritizeMany 插队到队首但守并发上限，完成一个补一个，后台项仍等 idle', async () => {
    const h = harness(2)
    h.loader.enqueue(['a', 'b', 'c', 'd', 'e'])
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'b'])
    h.loader.prioritizeMany(['e', 'd'])
    assert.deepEqual(h.started, ['a', 'b']) // 上限已满，不超发
    await h.finish('a')
    assert.deepEqual(h.started, ['a', 'b', 'e']) // 插队项完成即补位
    await h.finish('b')
    assert.deepEqual(h.started, ['a', 'b', 'e', 'd'])
    await h.finish('e'); await h.finish('d')
    assert.deepEqual(h.started, ['a', 'b', 'e', 'd']) // c 是后台项，等 idle
    h.runIdle()
    assert.deepEqual(h.started, ['a', 'b', 'e', 'd', 'c'])
    await h.finish('c')
    await h.loader.done
  })

  it('prioritizeAll 转紧急：立即启动且完成即补位（搜索场景）', async () => {
    const h = harness(1)
    h.loader.enqueue(['a', 'b', 'c'])
    h.loader.prioritizeAll()
    assert.deepEqual(h.started, ['a'])
    await h.finish('a')
    assert.deepEqual(h.started, ['a', 'b'])
    await h.finish('b')
    assert.deepEqual(h.started, ['a', 'b', 'c'])
    await h.finish('c')
    await h.loader.done
  })

  it('enqueue 去重；单键失败走 onError 且不堵队列，done 照常 resolve', async () => {
    const errors: string[] = []
    const idleCbs: Array<() => void> = []
    const loader = createBackgroundLoader<string>(
      async (key) => { if (key === 'bad') throw new Error('chunk 404'); return key },
      () => {},
      { concurrency: 2, scheduleIdle: (cb) => idleCbs.push(() => cb()), onError: (key) => errors.push(key) },
    )
    loader.enqueue(['bad', 'ok', 'ok', 'bad'])
    idleCbs.splice(0).forEach((cb) => cb())
    await loader.done
    assert.deepEqual(errors, ['bad'])
  })
})
