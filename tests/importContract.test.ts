// tests/importContract.test.ts —— AI 导入契约头基本行为（src/utils/importContract.ts）
// 注意：这里只测宽松的基本行为（合法通过 / 明显非法被拒），不钉具体错误文案与边界，
// 因为导入校验细节正在另一条工作线收紧，文案/边界随时可能变。
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  CONTRACT_HEADER,
  stripContractHeader,
  buildRepairPrompt,
} from '../src/utils/importContract'

describe('stripContractHeader', () => {
  it('合法契约头被剥掉，正文原样保留且无 error', () => {
    const { body, error } = stripContractHeader(`${CONTRACT_HEADER}\n{"a":1}`)
    assert.equal(error, undefined)
    assert.equal(body.trim(), '{"a":1}')
  })

  it('契约头前的空行不影响识别', () => {
    const { body, error } = stripContractHeader(`\n\n${CONTRACT_HEADER}\n{"a":1}`)
    assert.equal(error, undefined)
    assert.equal(body.trim(), '{"a":1}')
  })

  it('无契约头的旧输入原样放行（向后兼容）', () => {
    const text = '{"a":1}'
    const { body, error } = stripContractHeader(text)
    assert.equal(error, undefined)
    assert.equal(body, text)
  })

  it('明显非法的契约头被拒：工具不匹配 / 版本不匹配都返回 error', () => {
    for (const bad of [
      '#import-contract: some-other-tool/1\n{"a":1}',
      '#import-contract: cover-maker/999\n{"a":1}',
    ]) {
      const { error } = stripContractHeader(bad)
      assert.equal(typeof error, 'string')
      assert.ok((error as string).length > 0)
    }
  })

  it('空文本不报错', () => {
    const { error } = stripContractHeader('  \n ')
    assert.equal(error, undefined)
  })
})

describe('buildRepairPrompt', () => {
  it('包含契约头、逐条失败原因与上次产出原文', () => {
    const prompt = buildRepairPrompt(['原因一', '原因二'], '{"bad":true}')
    assert.ok(prompt.includes(CONTRACT_HEADER))
    assert.ok(prompt.includes('原因一'))
    assert.ok(prompt.includes('原因二'))
    assert.ok(prompt.includes('{"bad":true}'))
  })
})
