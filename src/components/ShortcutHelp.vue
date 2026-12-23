<!-- src/components/ShortcutHelp.vue -->
<!-- 快捷键帮助面板（A8）：ModalShell 壳，? 键 / 状态条「快捷键」按钮打开，Esc / 点遮罩关闭。
     清单逐条盘点自实际绑定，不写不存在的：
       useEditorKeyboard（全局键）、useCanvasViewport（空格平移/滚轮）、
       useElementInteractions（Shift 多选/Alt 拾取/Shift 旋转吸附）、useCanvasGuides（标尺参考线）、
       PropertiesPanel 文案框 Tab、LibraryPanel 搜索框 Esc、useDialog Enter/Esc、
       SvgEditorModal Tab 插入、useResponsivePanels 窄屏 Esc 关抽屉。 -->
<template>
  <ModalShell :show="show" title="快捷键与鼠标手势" size="m" @close="emit('close')">
    <template #title><Icon name="keyboard" :size="18" /> 快捷键与鼠标手势</template>
    <div class="text-sm space-y-1">
      <template v-for="grp in GROUPS" :key="grp.name">
        <p class="text-xs font-semibold text-amber-300/90 pt-3 pb-0.5 first:pt-0">{{ grp.name }}</p>
        <div v-for="r in grp.rows" :key="r[0]" class="flex justify-between items-baseline gap-4 border-b border-gray-800 py-1.5">
          <kbd class="shrink-0 bg-gray-800 border border-gray-600 rounded px-1.5 py-0.5 text-xs text-gray-200 font-mono">{{ r[0] }}</kbd>
          <span class="text-xs text-gray-400 text-right">{{ r[1] }}</span>
        </div>
      </template>
    </div>
    <p class="text-xs text-gray-500 mt-3 leading-relaxed">输入框内打字时画布快捷键自动让位（撤销/复制/粘贴走文本原生行为）；按钮/下拉聚焦时按空格也归原生激活，不会误触画布平移。</p>
    <template #footer>
      <button @click="emit('close')" class="btn btn-secondary">知道了</button>
    </template>
  </ModalShell>
</template>

<script setup lang="ts">
import Icon from './Icon.vue'
import ModalShell from './ModalShell.vue'

defineProps<{ show: boolean }>()
const emit = defineEmits<{ (e: 'close'): void }>()

const GROUPS: { name: string; rows: [string, string][] }[] = [
  {
    name: '选择',
    rows: [
      ['点击元素', '选中并可拖动（编组元素整组选中）'],
      ['Shift + 点击', '多选加减项（已选再点取消该项）'],
      ['Alt + 点击', '重叠层循环拾取（含点不中的装饰层）'],
      ['Tab / Shift + Tab', '按层级正 / 反序遍历选中'],
      ['点击空白', '取消选中'],
      ['/', '光标直达左侧搜索框（框内 Esc 清空并退出）'],
    ],
  },
  {
    name: '修改',
    rows: [
      ['方向键', '微移选中元素 2px（Shift = 10px）'],
      ['Ctrl / Cmd + C / V', '复制 / 粘贴元素'],
      ['Ctrl / Cmd + D', '就地复制一份'],
      ['Delete / Backspace', '删除选中'],
      ['拖动旋转柄 + Shift', '旋转按 15° 吸附'],
      ['文案框内 Tab / Shift + Tab', '跳下一条 / 上一条文案（首尾环绕）'],
      ['SVG 源码框内 Tab', '插入两个空格缩进'],
    ],
  },
  {
    name: '历史',
    rows: [
      ['Ctrl / Cmd + Z', '撤销'],
      ['Ctrl / Cmd + Y', '重做'],
      ['Ctrl / Cmd + Shift + Z', '重做'],
    ],
  },
  {
    name: '视图与画布',
    rows: [
      ['滚轮', '缩放画布（只影响预览，不改导出尺寸）'],
      ['Shift + 滚轮', '横向平移画布'],
      ['+ / -', '放大 / 缩小画布'],
      ['0', '缩放回到 100%'],
      ['1', '适应窗口'],
      ['鼠标中键拖动', '平移画布'],
      ['空格 + 左键拖动', '平移画布（同中键）'],
      ['R', '开关标尺'],
      ['.', '全屏专注编辑（再按 . 或 Esc 退出）'],
      ['从标尺拖出', '新建参考线；把参考线拖回标尺 / 画布外删除'],
    ],
  },
  {
    name: '面板与对话框',
    rows: [
      ['?', '打开本快捷键面板（Shift + /）'],
      ['Esc', '关闭弹窗 / 帮助面板；窄屏时关闭侧栏抽屉'],
      ['Enter', '确认对话框中确定（Esc 取消）'],
    ],
  },
]
</script>
