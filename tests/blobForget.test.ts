// tests/blobForget.test.ts —— blob 内联副本释放（src/utils/userTemplates.ts forgetBlobImage）
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { registerBlobImage, inlineBlobUrlsSync, forgetBlobImage } from '../src/utils/userTemplates'

// node 无 FileReader，补一个最小实现走 registerBlobImage 的小图路径
class FakeFileReader {
  result: string | null = null
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  readAsDataURL(blob: Blob) {
    blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`
      this.onload?.()
    }, () => this.onerror?.())
  }
}
;(globalThis as any).FileReader = FakeFileReader

describe('forgetBlobImage', () => {
  it('释放后内联副本消失且不再重新登记；未释放的图不受影响', async () => {
    const urlA = 'blob:http://localhost/forget-a'
    const urlB = 'blob:http://localhost/forget-b'
    assert.equal(await registerBlobImage(urlA, new Blob(['aaa'], { type: 'image/png' })), 'ok')
    assert.equal(await registerBlobImage(urlB, new Blob(['bbb'], { type: 'image/png' })), 'ok')
    assert.equal(inlineBlobUrlsSync(urlA).replaced, 1)

    forgetBlobImage(urlA)
    const after = inlineBlobUrlsSync(urlA)
    assert.equal(after.replaced, 0)
    assert.deepEqual(after.unresolved, [urlA])
    // 已 revoke 的 URL 即使再被登记也不写回缓存（防在途登记把副本复活）
    assert.equal(await registerBlobImage(urlA, new Blob(['aaa'], { type: 'image/png' })), 'failed')
    assert.equal(inlineBlobUrlsSync(urlA).replaced, 0)
    // 另一张图照常内联
    assert.equal(inlineBlobUrlsSync(urlB).replaced, 1)
  })
})
