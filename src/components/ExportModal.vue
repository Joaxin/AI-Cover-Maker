<template>
    <ModalShell :show="show" size="s" title="导出设置" @close="$emit('close')">
        <template #title><Icon name="upload" :size="18" /> 导出设置</template>
        <div class="space-y-5">
          <div class="info-box text-sm text-gray-300">
            <p>导出尺寸：<span class="text-white font-semibold">{{ Math.round(exportWidth * (format === 'html' ? 1 : effectiveScale)) }} × {{ Math.round(exportHeight * (format === 'html' ? 1 : effectiveScale)) }}</span> px</p>
            <p class="text-xs text-gray-500 mt-1">（设计尺寸 {{ exportWidth }} × {{ exportHeight }}，由画布比例决定<span v-if="format === 'html'">；HTML 为矢量文档，不吃倍率</span>）</p>
            <p v-if="format !== 'html' && scaleClamped" class="text-xs text-amber-400 mt-1"><Icon name="alert-triangle" :size="14" /> 画布较大，{{ scale }}x 会超导出内存上限，实际按 {{ effectiveScale }}x 导出</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">导出格式</label>
            <div class="flex gap-2">
              <button v-for="f in FORMATS" :key="f" @click="format = f"
                class="flex-1 py-2 rounded text-sm font-medium transition"
                :class="format === f ? 'bg-amber-500/20 text-amber-200' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'">
                {{ f.toUpperCase() }}
              </button>
            </div>
            <p v-if="format === 'html'" class="text-xs text-gray-500 mt-2">单文件，保留动态效果；图片会尽量内嵌，内嵌不了的外部链接图片/字体会在导出后列出清单（离线打开可能缺失）</p>
            <p v-else-if="format === 'webp'" class="text-xs text-gray-500 mt-2">同等画质下体积明显小于 JPEG，适合网页与多数平台上传；个别老浏览器可能编不出，届时改用 PNG/JPEG</p>
          </div>

          <div :class="format === 'html' ? 'opacity-40 pointer-events-none' : ''">
            <label class="block text-sm font-medium text-gray-300 mb-2">高清倍率</label>
            <div class="flex gap-2">
              <button v-for="s in SCALES" :key="s" @click="scale = s"
                class="flex-1 py-2 rounded text-sm font-medium transition"
                :class="scale === s ? 'bg-amber-500/20 text-amber-200' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'">
                {{ s }}x
              </button>
            </div>
            <p class="text-xs text-gray-500 mt-2">2x/3x 适合对清晰度要求高的平台；文件更大，导出更慢</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">
              图片质量 <span class="text-amber-300">({{ Math.round(quality * 100) }}%)</span>
            </label>
            <input type="range" min="0.1" max="1" step="0.05" v-model.number="quality"
              class="w-full accent-amber-500" :disabled="!usesQuality" />
            <p v-if="!usesQuality" class="text-xs text-gray-500 mt-1">{{ format === 'png' ? 'PNG 为无损格式，质量参数不适用' : 'HTML 为矢量文档，质量参数不适用' }}</p>
          </div>

          <div class="info-box space-y-3">
            <label class="flex items-center justify-between gap-3 cursor-pointer">
              <span class="text-sm font-medium text-gray-300"><Icon name="type" :size="14" /> 全局水印</span>
              <input type="checkbox" v-model="watermark.enabled" class="accent-amber-500 w-4 h-4" />
            </label>
            <p class="text-xs text-gray-500 leading-relaxed">开启后单张、批量、复制图片与 HTML 导出都会带上；只在导出时叠加，不进模板与草稿数据。</p>
            <template v-if="watermark.enabled">
              <input v-model="watermark.text" type="text" :maxlength="WATERMARK_TEXT_MAX"
                placeholder="水印文字，如 @你的账号名"
                class="input w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200 focus:border-amber-500" />
              <p v-if="!watermark.text.trim()" class="text-xs text-amber-400"><Icon name="alert-triangle" :size="14" /> 文字为空时水印不会出现，填上文字才生效</p>
              <div>
                <label class="block text-xs font-medium text-gray-400 mb-1.5">位置</label>
                <div class="grid grid-cols-5 gap-1.5">
                  <button v-for="pos in POSITIONS" :key="pos.value" @click="watermark.position = pos.value"
                    class="py-1.5 rounded text-xs font-medium transition"
                    :class="watermark.position === pos.value ? 'bg-amber-500/20 text-amber-200' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'">
                    {{ pos.label }}
                  </button>
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-400 mb-1.5">
                  透明度 <span class="text-amber-300">({{ Math.round(watermark.opacity * 100) }}%)</span>
                </label>
                <input type="range" min="0.1" max="1" step="0.05" v-model.number="watermark.opacity" class="w-full accent-amber-500" />
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-400 mb-1.5">
                  字号 <span class="text-amber-300">（画布短边的 {{ (watermark.sizeRatio * 100).toFixed(1) }}%）</span>
                </label>
                <input type="range" min="0.015" max="0.08" step="0.005" v-model.number="watermark.sizeRatio" class="w-full accent-amber-500" />
              </div>
            </template>
          </div>

          <div class="info-box text-xs text-gray-400">
            <p><Icon name="lightbulb" :size="14" /> 预估文件大小：<span class="text-white font-semibold">{{ estimatedSize }}</span></p>
          </div>

          <p class="text-xs text-gray-500 leading-relaxed">
            <Icon name="save" :size="14" /> 保存位置：<span class="text-gray-300">{{ canPickLocation ? '当前浏览器支持「选位置」，导出时直接存到你指定的文件夹' : '当前浏览器不支持选位置，将下载到默认文件夹（用 Chrome / Edge 可用此功能）' }}</span>
          </p>

          <div class="flex gap-2">
            <button @click="startCopy" :disabled="exporting || copying || busy"
              class="btn btn-secondary btn-lg flex-1" title="渲染 PNG 并写入剪贴板，可直接粘贴到聊天或文档">
              <Icon :name="copying ? 'loader' : 'copy'" :size="16" :class="{ 'animate-spin': copying }" /> {{ copying ? '复制中…' : '复制图片' }}
            </button>
            <button @click="startExport" :disabled="exporting || copying || busy"
              class="btn btn-primary btn-lg flex-[1.4] shadow-lg">
              <Icon :name="exporting ? 'loader' : 'rocket'" :size="16" :class="{ 'animate-spin': exporting }" /> {{ exporting ? '导出中…' : '确认导出' }}
            </button>
          </div>
          <p class="text-xs text-gray-500 -mt-2">「复制图片」按当前倍率渲染 PNG（含水印）写入剪贴板；浏览器不支持时会有提示，改用下载即可。</p>
        </div>
    </ModalShell>
  </template>

  <script setup lang="ts">
  import { ref, reactive, computed, watch } from 'vue'
  import ModalShell from './ModalShell.vue'
  import { loadPrefs, savePrefs, type ExportFormat, type ExportScale } from '../utils/prefs'
  import { estimateImageBytes, formatUsesQuality } from '../utils/exportFormat'
  import { WATERMARK_TEXT_MAX, type WatermarkPosition } from '../utils/watermark'
  import { isFsAccessSupported } from '../utils/fsAccess'
  import { clampExportScale } from '../utils/exportBounds'
  import Icon from './Icon.vue'

  const props = withDefaults(defineProps<{
    show: boolean
    exportWidth: number
    exportHeight: number
    /** 父级导出/复制进行中（useExport.exportBusy）：两颗按钮一起锁，防并发 */
    busy?: boolean
  }>(), { busy: false })

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'export', options: { format: ExportFormat; quality: number; scale: ExportScale }): void
    (e: 'copy-image', options: { scale: ExportScale }): void
  }>()

  const FORMATS: ExportFormat[] = ['png', 'jpeg', 'webp', 'html']
  const SCALES: ExportScale[] = [1, 2, 3]
  const POSITIONS: Array<{ value: WatermarkPosition; label: string }> = [
    { value: 'top-left', label: '左上' },
    { value: 'top-right', label: '右上' },
    { value: 'center', label: '居中' },
    { value: 'bottom-left', label: '左下' },
    { value: 'bottom-right', label: '右下' }
  ]

  const stored = loadPrefs()
  const format = ref<ExportFormat>(stored.exportFormat)
  const quality = ref(stored.exportQuality)
  const scale = ref<ExportScale>(stored.exportScale)
  const watermark = reactive({ ...stored.watermark })
  const exporting = ref(false)
  const copying = ref(false)
  const canPickLocation = isFsAccessSupported()
  const usesQuality = computed(() => format.value !== 'html' && formatUsesQuality(format.value))
  watch([format, quality, scale], ([f, q, s]) => savePrefs({ exportFormat: f, exportQuality: q, exportScale: s }))
  watch(watermark, (w) => savePrefs({ watermark: { ...w } }))
  // 每次打开都复位按钮，避免上一次导出中途被关掉后按钮还停在「导出中」
  watch(() => props.show, (v) => { if (v) { exporting.value = false; copying.value = false } })
  // 父级忙碌结束（复制成功/失败都不关弹窗）时复位复制按钮
  watch(() => props.busy, (b) => { if (!b) copying.value = false })

  // 与实际导出同一口径：超内存上限时倍率会被压低，弹窗显示必须跟着压，别报假尺寸
  const effective = computed(() => clampExportScale(props.exportWidth, props.exportHeight, scale.value))
  const effectiveScale = computed(() => effective.value.scale)
  const scaleClamped = computed(() => effective.value.clamped)

  function startExport() {
    if (exporting.value || copying.value || props.busy) return
    exporting.value = true
    emit('export', { format: format.value, quality: quality.value, scale: scale.value })
  }

  function startCopy() {
    if (exporting.value || copying.value || props.busy) return
    copying.value = true
    // 同步 emit：父级要在用户手势的同步调用栈里构造 ClipboardItem（Safari 要求），这里不能先 await
    emit('copy-image', { scale: scale.value })
    // 父级若因不支持剪贴板等原因没进入 busy，watch 不会触发，兜底复位免得按钮锁死
    setTimeout(() => { if (!props.busy) copying.value = false }, 600)
  }

  const estimatedSize = computed(() => {
    if (format.value === 'html') return '内联样式表 + 图片，通常几百 KB'
    const pixels = props.exportWidth * props.exportHeight * effectiveScale.value * effectiveScale.value
    const bytes = estimateImageBytes(format.value, pixels, quality.value)
    return `≈ ${(bytes / 1024).toFixed(0)} KB`
  })
  </script>
