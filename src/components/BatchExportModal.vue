<template>
  <ModalShell :show="show" size="m" title="批量出图" :mask-close="!locked" :close-disabled="locked" @close="close">
      <template #title><Icon name="layers" :size="18" /> 批量出图</template>
      <div class="space-y-4">
        <div class="info-box text-xs text-gray-400 leading-relaxed">
          <p>一行一条封面，直接粘 Excel/表格（Tab 分隔多段），或每行只写一条：</p>
          <p class="mt-1 text-gray-300">第 1 段 <Icon name="arrow-right" :size="14" /> 第 1 行文案槽，第 2 段 <Icon name="arrow-right" :size="14" /> 第 2 行……（按画面从上到下；<span class="text-gray-200"><Icon name="image" :size="14" /> 图片坑位行</span>不占位）</p>
          <p class="mt-1">当前模板可填 <span class="text-amber-300 font-semibold">{{ slotCount }}</span> 行文案，超出的段丢弃；空段（含从 Excel 粘来的空列）= 该槽保留模板原文。</p>
        </div>

        <textarea v-model="text" rows="8" :disabled="locked" data-batch-input
          placeholder="春天露营计划&#9;装备清单&#10;城市夜跑指南&#9;护膝怎么选&#10;一碗汤的秋冬序曲"
          class="input w-full bg-gray-800 border border-gray-700 rounded-lg p-3 text-sm text-gray-200 resize-y focus:border-amber-500 disabled:opacity-45 font-mono"></textarea>

        <p v-if="draftNotice" class="text-xs text-amber-400"><Icon name="alert-triangle" :size="14" /> {{ draftNotice }}</p>

        <div v-if="rows.length" class="text-xs text-gray-400">
          共 <span class="text-white font-semibold">{{ rows.length }}</span> 条，将导出 <span class="text-amber-300 font-semibold">{{ rows.length }}</span> 张 {{ format.toUpperCase() }}
          <span v-if="overflowN" class="text-amber-400">（{{ overflowN }} 条文案超出 {{ slotCount }} 个槽位被丢弃）</span>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">导出格式</label>
          <div class="flex gap-2">
            <button v-for="f in FORMATS" :key="f" @click="format = f" :disabled="locked"
              class="flex-1 py-2 rounded text-sm font-medium transition disabled:opacity-45"
              :class="format === f ? 'bg-amber-500/20 text-amber-200' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'">
              {{ f.toUpperCase() }}
            </button>
          </div>
          <div v-if="formatUsesQuality(format)" class="mt-3">
            <label class="block text-sm font-medium text-gray-300 mb-2">
              图片质量 <span class="text-amber-300">({{ Math.round(quality * 100) }}%)</span>
            </label>
            <input type="range" min="0.1" max="1" step="0.05" v-model.number="quality" :disabled="locked" class="w-full accent-amber-500" />
          </div>
          <p v-if="watermarkOn" class="text-xs text-amber-300 mt-2"><Icon name="type" :size="14" /> 全局水印已开启，这批图都会带上（在「导出设置」里改）</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">高清倍率</label>
          <div class="flex gap-2">
            <button v-for="s in SCALES" :key="s" @click="scale = s" :disabled="locked"
              class="flex-1 py-2 rounded text-sm font-medium transition disabled:opacity-45"
              :class="scale === s ? 'bg-amber-500/20 text-amber-200' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'">
              {{ s }}x
            </button>
          </div>
          <p class="text-xs text-gray-500 mt-1">输出 {{ Math.round(exportWidth * effectiveScale) }} × {{ Math.round(exportHeight * effectiveScale) }} px/张；行数多时先用 1x 试跑</p>
          <p v-if="scaleClamped" class="text-xs text-amber-400 mt-1"><Icon name="alert-triangle" :size="14" /> 画布较大，{{ scale }}x 会超导出内存上限，实际按 {{ effectiveScale }}x 导出</p>
        </div>

        <button @click="start" :disabled="locked || !rows.length || !slotCount"
          class="btn btn-primary btn-lg w-full shadow-lg">
          <Icon :name="busy || starting ? 'loader' : !slotCount ? 'alert-triangle' : rows.length ? 'rocket' : 'clipboard-paste'" :size="16" :class="{ 'animate-spin': busy || starting }" />
          {{ busy ? (progress || '准备中…') : starting ? '准备中…（选目标文件夹）' : !slotCount ? '当前画面没有可填的文案槽' : rows.length ? `批量导出 ${rows.length} 张` : '先在上方粘贴文案（一行一条）' }}
        </button>
        <p class="text-[11px] text-gray-500">导出期间别切模板；浏览器首次会问「允许下载多个文件」，点允许。文件名 = 模板名-序号-首段前 10 字.{{ formatExt(format) }}</p>
      </div>
  </ModalShell>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ModalShell from './ModalShell.vue'
import { loadPrefs, savePrefs, type ExportScale } from '../utils/prefs'
import { formatExt, formatUsesQuality, isImageExportFormat, type ImageExportFormat } from '../utils/exportFormat'
import { watermarkActive } from '../utils/watermark'
import { clampExportScale } from '../utils/exportBounds'
import { loadBatchDraft, saveBatchDraft, BATCH_DRAFT_MAX_BYTES } from '../utils/batchDraft'
import Icon from './Icon.vue'

const props = defineProps<{
  show: boolean
  busy: boolean
  progress: string
  slotCount: number
  exportWidth: number
  exportHeight: number
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'run', rows: string[][], scale: ExportScale, format: ImageExportFormat, quality: number): void
}>()

const SCALES: ExportScale[] = [1, 2, 3]
const FORMATS: ImageExportFormat[] = ['png', 'jpeg', 'webp']
// 与单张导出共用 prefs 的格式/质量记忆；单张选了 HTML 时批量回退 PNG（批量只出位图）
const stored = loadPrefs()
const format = ref<ImageExportFormat>(isImageExportFormat(stored.exportFormat) ? stored.exportFormat : 'png')
const quality = ref(stored.exportQuality)
const watermarkOn = watermarkActive(stored.watermark)
watch([format, quality], ([f, q]) => savePrefs({ exportFormat: f, exportQuality: q }))
// 批量草稿落盘上限 200KB（#1）：超限只截断落盘副本，内存原文不动、本次仍可全量导出；
// 截断/写失败必须出声——旧实现整串无上限写且静默吞错，粘大表能挤爆存储池连带草稿箱。
const text = ref(loadBatchDraft())
const draftNotice = ref('')
function persistDraft(v: string) {
  const r = saveBatchDraft(v)
  draftNotice.value = !r.ok
    ? '批量文案没能存到本机（浏览器存储已满或不可用），关掉页面后这份文案会丢，先导出或另行保存'
    : r.truncated
      ? `文案太长，自动保存只保留前 ${Math.round(BATCH_DRAFT_MAX_BYTES / 1024)}KB（按整行截断），超出部分关掉页面会丢；本次导出仍按全文`
      : ''
}
persistDraft(text.value) // 旧版本存下的超限大串：打开即把落盘副本压回上限内并提示，内存原文保留
const scale = ref<ExportScale>(2)
watch(text, persistDraft)

const rows = computed(() => text.value.split(/\r?\n/)
  // 必须先按 Tab 切开再逐格 trim：整行 trim 会连行首制表符一起吃掉，
  // 从 Excel 粘来的空列（如 "\t副标题"）就少了位置标记，整行向左挤错位
  .map(l => l.includes('\t') ? l.split('\t').map(c => c.trim()) : [l.trim()])
  // 行尾空段是粘贴的隐形残留（看不见的制表符），按「缺段」丢弃；行首/行中空段必须留着占位
  .map(cells => { while (cells.length && !cells[cells.length - 1]) cells.pop(); return cells })
  .filter(cells => cells.length))
const overflowN = computed(() => rows.value.filter(r => r.length > props.slotCount).length)

// 父级 runBatch 要先弹「选文件夹」才置 busy，这段窗口里 busy 仍为 false：
// 不自锁的话连点会并发跑两批、关弹窗后批量还在后台改编辑状态。
const starting = ref(false)
let startingTimer: ReturnType<typeof setTimeout> | undefined
const locked = computed(() => props.busy || starting.value)
watch(() => props.busy, (b) => { if (b) { starting.value = false; clearTimeout(startingTimer) } })
watch(() => props.show, (v) => { if (v) starting.value = false })

const effective = computed(() => clampExportScale(props.exportWidth, props.exportHeight, scale.value))
const effectiveScale = computed(() => effective.value.scale)
const scaleClamped = computed(() => effective.value.clamped)

function close() {
  if (locked.value) return
  emit('close')
}

function start() {
  if (locked.value || !rows.value.length || !props.slotCount) return
  starting.value = true
  // 兜底解锁：父级若因故没进入 busy（异常早退），别把弹窗永久锁死
  clearTimeout(startingTimer)
  startingTimer = setTimeout(() => { if (!props.busy) starting.value = false }, 120000)
  emit('run', rows.value, scale.value, format.value, quality.value)
}
</script>
