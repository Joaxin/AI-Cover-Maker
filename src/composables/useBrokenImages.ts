// src/composables/useBrokenImages.ts —— 缺图可见化状态（自 TemplateRenderer.vue 纯搬移）
// 维护 broken 图片元素 id 集合并向上汇报；切模板时清空。占位样式 .img-broken 在 ElementContent。
import { ref, watch } from 'vue'

export function useBrokenImages(templateId: () => string, onChange: (ids: string[]) => void) {
  // ===== 缺图可见化：broken img 默认只渲染空白框，导出成品会留下看不出原因的空洞 =====
  const brokenImageIds = ref<Set<string>>(new Set())
  function markImageBroken(id: string, broken: boolean) {
    const next = new Set(brokenImageIds.value)
    if (broken) next.add(id)
    else next.delete(id)
    brokenImageIds.value = next
    onChange([...next])
  }
  watch(templateId, () => {
    if (brokenImageIds.value.size) onChange([])
    brokenImageIds.value = new Set()
  })
  return { brokenImageIds, markImageBroken }
}
