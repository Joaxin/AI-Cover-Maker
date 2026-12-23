<template>
  <!-- 弹窗壳（中期档统一）：三档宽 S 420 / M 640 / L 960、圆角 16、遮罩/入场走 style.css。
       各弹窗只填标题与内容，不再各自手写遮罩与壳。flush 时正文不加内边距（tabs/双栏类布局自管）。 -->
  <div v-if="show" class="modal-mask" @click.self="maskClose && emit('close')">
    <div class="modal-shell" :class="`modal-${size}`" role="dialog" aria-modal="true" :aria-label="title">
      <div class="modal-head">
        <h3 class="modal-title"><slot name="title">{{ title }}</slot></h3>
        <button @click="emit('close')" :disabled="closeDisabled" class="btn btn-ghost btn-icon text-xl leading-none" aria-label="关闭">&times;</button>
      </div>
      <div class="modal-body" :class="{ 'modal-body--flush': flush }">
        <slot />
      </div>
      <div v-if="$slots.footer" class="modal-foot">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  show?: boolean
  title: string
  size?: 's' | 'm' | 'l'
  flush?: boolean
  /** 点遮罩是否关闭（导出进行中等锁定态传 false） */
  maskClose?: boolean
  closeDisabled?: boolean
}>(), { show: true, size: 'm', flush: false, maskClose: true, closeDisabled: false })

const emit = defineEmits<{ (e: 'close'): void }>()
</script>
