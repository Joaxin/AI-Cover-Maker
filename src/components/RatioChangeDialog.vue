<template>
    <ModalShell :show="show" size="s" title="切换画布比例" @close="$emit('close')">
        <template #title><Icon name="ruler" :size="18" /> 切换画布比例</template>
        <div class="space-y-4">
          <p class="text-sm text-gray-400">
            从 <span class="text-white font-semibold">{{ fromLabel }}</span> 切换到 <span class="text-amber-300 font-semibold">{{ toLabel }}</span>，请选择内容适配方式：
          </p>
          <div class="space-y-3">
            <button @click="pick('expand')" class="card w-full text-left p-4 hover:bg-gray-700 hover:ring-1 hover:ring-amber-500/60 transition group">
              <div class="flex items-center gap-3">
                <span class="text-gray-300"><Icon name="expand" :size="18" /></span>
                <div>
                  <p class="text-sm font-semibold text-white group-hover:text-amber-300">同色扩展</p>
                  <p class="text-xs text-gray-400 mt-1">满幅背景/纹理层自动拉伸补满新画布，其余内容居中不缩放</p>
                </div>
              </div>
            </button>
            <div class="card w-full p-4 transition group">
              <button @click="pick('crop')" class="flex items-center gap-3 w-full text-left cursor-pointer">
                <span class="text-gray-300"><Icon name="scissors" :size="18" /></span>
                <div>
                  <p class="text-sm font-semibold text-white group-hover:text-amber-300">对等裁切 <span class="text-[11px] font-normal text-gray-500">居中</span></p>
                  <p class="text-xs text-gray-400 mt-1">从上下（或左右）等量裁掉多余部分，保留中心内容</p>
                </div>
              </button>
              <div class="flex flex-wrap items-center gap-1.5 mt-2.5 pl-11">
                <span class="text-[11px] text-gray-500 w-full">或指定裁掉哪边（点即应用）：</span>
                <button v-for="a in shownAnchors" :key="a.label" @click="pick('crop', a.value)"
                        class="px-2 py-0.5 rounded bg-gray-900/60 text-[11px] text-gray-300 hover:ring-1 hover:ring-amber-500/60 hover:text-white cursor-pointer transition duration-150"><Icon :name="a.icon" :size="14" /> {{ a.label }}</button>
              </div>
            </div>
            <button @click="pick('scale')" class="card w-full text-left p-4 hover:bg-gray-700 hover:ring-1 hover:ring-amber-500/60 transition group">
              <div class="flex items-center gap-3">
                <span class="text-gray-300"><Icon name="scan" :size="18" /></span>
                <div>
                  <p class="text-sm font-semibold text-white group-hover:text-amber-300">等距缩放</p>
                  <p class="text-xs text-gray-400 mt-1">整体等比缩放内容以完整适配新比例</p>
                </div>
              </div>
            </button>
          </div>
          <label class="flex items-center gap-2 text-xs text-gray-400 cursor-pointer select-none pt-1">
            <input type="checkbox" v-model="remember" class="accent-amber-500" />
            记住我选的算法，下次切比例直接套用（再选比例时按住 Alt 可回到本窗口改设置）
          </label>
        </div>
    </ModalShell>
  </template>
  
  <script setup lang="ts">
  import { computed, ref } from 'vue'
  import Icon from './Icon.vue'
  import ModalShell from './ModalShell.vue'

  const props = defineProps<{
    show: boolean
    fromLabel: string
    toLabel: string
    /** 目标宽度与原生宽不一致时才显示保左/保右（预设比例下宽度恒不变，横向锚点是空操作） */
    allowSideAnchor?: boolean
    remembered?: boolean
  }>()

  const emit = defineEmits<{
    (e: 'close'): void
    (e: 'confirm', algorithm: 'expand' | 'crop' | 'scale', anchor?: { x: number; y: number }, remember?: boolean): void
  }>()
  const remember = ref(!!props.remembered)
  function pick(algo: 'expand' | 'crop' | 'scale', anchor?: { x: number; y: number }) {
    emit('confirm', algo, anchor, remember.value)
  }

  // 裁切保边锚点：value 是内容在视口中的贴边位置（0=贴起始边）
  const cropAnchors = [
    { label: '保顶', icon: 'arrow-up' as const, value: { x: 0.5, y: 0 } },
    { label: '保底', icon: 'arrow-down' as const, value: { x: 0.5, y: 1 } },
    { label: '保左', icon: 'arrow-left' as const, value: { x: 0, y: 0.5 } },
    { label: '保右', icon: 'arrow-right' as const, value: { x: 1, y: 0.5 } }
  ]
  const shownAnchors = computed(() => props.allowSideAnchor ? cropAnchors : cropAnchors.filter(a => a.value.x === 0.5))
  </script>