<!--
  品牌标：封面工厂。
  与 public/favicon.svg 同一套几何，去掉徽章底——侧栏本身是深底，再套一层圆角徽章会糊成一块。
  viewBox 裁到图形实际外框（而不是 0 0 64 64），这样 28px 的标能占满可用像素，
  否则默认留白会把白色厂房压成一根细条。
-->
<template>
  <svg :width="size" :height="size" viewBox="4 9 56 47" fill="none"
       xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="label">
    <defs>
      <linearGradient id="brand-cover" x1="30" y1="10" x2="56" y2="42" gradientUnits="userSpaceOnUse">
        <stop stop-color="#FDE68A"/>
        <stop offset="1" stop-color="#F59E0B"/>
      </linearGradient>
    </defs>
    <!-- 厂房：满宽地基 + 三齿锯齿屋顶 + 左侧烟囱 -->
    <path d="M5 41L5 33L23 41L23 33L41 41L41 33L59 41L59 55L5 55Z" :fill="mono" />
    <rect x="8" y="21" width="8" height="22" rx="1.4" :fill="mono" />
    <!-- 成品：琥珀封面卡压在屋顶线上 -->
    <rect x="30" y="10" width="26" height="32" rx="6.5" fill="url(#brand-cover)" />
    <rect x="35.5" y="17.5" width="15" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.92" />
    <rect x="35.5" y="25" width="10" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.58" />
    <rect x="35.5" y="32.5" width="8" height="5" rx="1.5" fill="#7C2D12" fill-opacity="0.22" />
  </svg>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  /** 显示边长（px） */
  size?: number
  /** 厂房剪影色；默认近白，用于深色底 */
  mono?: string
  /** 无障碍名称 */
  label?: string
}>(), {
  size: 28,
  mono: '#F8FAFC',
  label: '封面工厂',
})
</script>
