// src/composables/usePropTabs.ts
// 属性面板分区（元素/文案/风格）：页签状态、Transform 展开、选中元素时的页签联动。
// 自 App.vue 纯搬移，行为不变；growAllSlots 由文案槽域提供，App 以惰性转发注入
// （切回文案页签时才调用），openFocusPanelNow 由视口域注入。
import { ref, nextTick, watch, type Ref } from 'vue'
import type { IconName } from '../utils/iconPaths'

export type PropTabId = 'element' | 'copy' | 'style'

export function usePropTabs(deps: {
  selectedIds: Ref<string[]>
  openFocusPanelNow: () => void
  growAllSlots: () => void
}) {
  const { selectedIds, openFocusPanelNow, growAllSlots } = deps
// ===== 属性面板分区：元素 / 文案 / 风格 =====
// 默认落在「文案」：量产主流程就是选模板、填词、导出；点画布元素仍会自动跳到元素页
const propTab = ref<PropTabId>('copy')
const propTabs: { id: PropTabId; label: string; icon: IconName }[] = [
  { id: 'element', label: '元素', icon: 'shapes' },
  { id: 'copy', label: '文案', icon: 'file-text' },
  { id: 'style', label: '风格', icon: 'palette' }
]
const propScrollRef = ref<HTMLElement | null>(null)
// Transform 数值区：未选中时折叠省空间，选中元素即自动展开
const transformOpen = ref(false)
function switchPropTab(id: PropTabId) {
  propTab.value = id
  // 切回文案页签时 textarea 是重新挂载的（高度回到 rows=2），必须重增高；守卫只拦 watch 的无谓触发，不拦这里
  nextTick(() => { if (id === 'copy') growAllSlots(); propScrollRef.value?.scrollTo(0, 0) })
}
watch(selectedIds, ids => {
  if (!ids.length) return
  // 从「文案」页签里选中元素不该把人弹出该页签（逐条填词时每聚焦一行都会选中）
  if (propTab.value === 'style') propTab.value = 'element'
  // 选中即展开 Transform：形状类元素只有这一张卡，默认折叠等于没有任何可调面板
  // 例外：「文案」页签逐条填词时每聚焦一行都算一次选中，在那里反复展开会把当前行顶出视口
  if (propTab.value !== 'copy') transformOpen.value = true
  // 全屏专注模式没有常驻侧栏：选中元素即自动滑出属性面板（浮层，不动画布；取消选中不自动关，可手动收）
  openFocusPanelNow()
})
  return { propTab, propTabs, propScrollRef, transformOpen, switchPropTab }
}
