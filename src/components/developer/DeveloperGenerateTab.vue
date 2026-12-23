<template>
  <!-- Tab 5b: 场景生成提示词（多图 + 关键词 + 场景到精确模板） -->
  <div class="space-y-2.5">
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium text-gray-300"><Icon name="target" :size="16" /> 场景生成</span>
      <span class="text-[11px] text-gray-500">多张图片 + 关键词 <Icon name="arrow-right" :size="14" /> 一张精确模板</span>
    </div>
    <p class="text-xs text-gray-400 leading-relaxed">
      填好后点「复制生成提示词」，把提示词连同你要用的图片一起发给有视觉能力的 AI，产出 JSON 回「<Icon name="download" :size="14" /> 导入」页校验。图片只作构图/配色/内容参考，不会嵌进 JSON——模板里的图片位是占位虚框，导入后在编辑器里换成你的真图。没给真图的封面，提示词会要求 AI 亲手画内联 SVG 视觉主体（版式/视觉主体/配色/文案/反 AI 味规则包已内嵌）。
    </p>
    <div>
      <label class="block text-xs text-gray-400 mb-1">目标场景（发给谁、发在哪个平台、想达到什么效果）</label>
      <input v-model="genScene" type="text" placeholder="例：小红书母婴号，晒遛娃好去处，要轻松种草感，3:4 竖版"
             class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">关键词（主题词、必须出现的字、想要的调性）</label>
      <input v-model="genKeywords" type="text" placeholder="例：营地、亲子、免费、夏日、手绘感、大字报"
             class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">图片清单（一行一张，写清这张图是干嘛的）</label>
      <textarea v-model="genImages" rows="3" placeholder="图1 = 主照片（孩子在营地跑）&#10;图2 = 我喜欢的配色截图&#10;图3 = 参考版式的一张海报"
                class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500 resize-y"></textarea>
      <p v-if="genImagesCount" class="text-[11px] text-gray-500 mt-1">已列 {{ genImagesCount }} 张 —— 记得发消息时真的把这些图附上</p>
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">附加要求（可选：禁用的元素、必须留的位置、字号风格…）</label>
      <input v-model="genExtra" type="text" placeholder="例：不要渐变底；右下角留二维码位；标题必须两行以内"
             class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500" />
    </div>
    <div>
      <label class="block text-xs text-gray-400 mb-1">素材文案（可选：整段贴文章/商品详情/稿子，AI 提炼要点做封面）</label>
      <textarea v-model="genSource" rows="4" placeholder="贴一篇推文、一段商品详情、一份讲稿……封面文案将从这里提炼，而不是凭空编"
                class="input w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-xs text-gray-200 focus:border-amber-500 resize-y font-mono"></textarea>
    </div>
    <p v-if="promptLoading" class="text-xs text-gray-500">正在读取规范…</p>
    <div v-else-if="promptError" class="text-xs space-y-2">
      <p class="text-red-400">规范读取失败：{{ promptError }}</p>
      <button @click="$emit('load-prompt')" class="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-xs text-gray-200">重试</button>
    </div>
    <button v-else @click="$emit('copy-generate')" :disabled="!genHasContent"
            class="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-gray-700 disabled:cursor-not-allowed text-gray-950 font-semibold py-2 rounded text-sm font-medium">
      <Icon name="copy" :size="14" /> 复制生成提示词<span class="text-[11px] opacity-70">（含完整规范，约 {{ genChars.toLocaleString() }} 字符）</span>
    </button>
    <p v-if="genCopied" class="text-green-400 text-xs text-center"><Icon name="check-circle" :size="14" /> 已复制：粘给 AI 时记得连图片一起发；产出回到「<Icon name="download" :size="14" /> 导入」校验</p>
    <p v-else-if="!genHasContent" class="text-[11px] text-gray-500 text-center">至少填「目标场景」或「关键词」一项</p>
  </div>
</template>

<script setup lang="ts">
import Icon from '../Icon.vue'

// 表单字段双向绑定：状态本体在父级 useDeveloperGenerate，切 tab 不丢已填内容
const genScene = defineModel<string>('genScene', { required: true })
const genKeywords = defineModel<string>('genKeywords', { required: true })
const genImages = defineModel<string>('genImages', { required: true })
const genExtra = defineModel<string>('genExtra', { required: true })
const genSource = defineModel<string>('genSource', { required: true })

defineProps<{
  genImagesCount: number
  genHasContent: boolean
  genChars: number
  genCopied: boolean
  promptLoading: boolean
  promptError: string
}>()

defineEmits<{
  (e: 'load-prompt'): void
  (e: 'copy-generate'): void
}>()
</script>
