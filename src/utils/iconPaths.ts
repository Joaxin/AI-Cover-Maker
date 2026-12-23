// 内联线性图标子集（Lucide 风格：24 viewBox、描边 1.75、圆头圆角、currentColor）。
// 不引 lucide-vue-next：整包为上千个图标的 ESM 文件集，安装体积大；本项目实际只用下面这批，
// 内联子集零依赖、随包体积仅本文件大小。路径为按 Lucide 语义自绘的简化子集。
// 语义约定（全站统一，勿混用）：
//   导入 = download（箭头落入托盘） / 导出 = upload（箭头离开托盘），方向相反、一眼可辨；
//   收藏 = star（实心=已收藏）；我的模板 = bookmark；关闭/移除 = x；复制 = copy；粘贴 = clipboard-paste。
export const ICON_PATHS = {
  'layout-grid': ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M14 14h7v7h-7z', 'M3 14h7v7H3z'],
  check: ['M20 6 9 17l-5-5'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14', 'M21 21l-4.3-4.3'],
  x: ['M18 6 6 18', 'M6 6l12 12'],
  star: ['M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'],
  bookmark: ['M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z'],
  'chevron-down': ['M6 9l6 6 6-6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  lightbulb: ['M9 18h6', 'M10 22h4', 'M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.4 1 2.3h6c0-.9.4-1.8 1-2.3A7 7 0 0 0 12 2z'],
  save: ['M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z', 'M17 21v-8H7v8', 'M7 3v5h8'],
  play: ['M6 4l14 8-14 8z'],
  pause: ['M7 4h3.5v16H7z', 'M13.5 4H17v16h-3.5z'],
  maximize: ['M8 3H5a2 2 0 0 0-2 2v3', 'M16 3h3a2 2 0 0 1 2 2v3', 'M16 21h3a2 2 0 0 0 2-2v-3', 'M8 21H5a2 2 0 0 1-2-2v-3'],
  expand: ['M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'],
  scan: ['M3 7V5a2 2 0 0 1 2-2h2', 'M17 3h2a2 2 0 0 1 2 2v2', 'M21 17v2a2 2 0 0 1-2 2h-2', 'M7 21H5a2 2 0 0 1-2-2v-2', 'M3 12h18'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  upload: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M17 8l-5-5-5 5', 'M12 3v12'],
  settings: [
    'M19.0 9.7L19.3 10.8L21.5 10.8L21.5 13.2L19.3 13.2L19.0 14.3L18.6 15.3L18.0 16.3L19.6 17.9L17.9 19.6L16.3 18.0L15.3 18.6L14.3 19.0L13.2 19.3L13.2 21.5L10.8 21.5L10.8 19.3L9.7 19.0L8.7 18.6L7.7 18.0L6.1 19.6L4.4 17.9L6.0 16.3L5.4 15.3L5.0 14.3L4.7 13.2L2.5 13.2L2.5 10.8L4.7 10.8L5.0 9.7L5.4 8.7L6.0 7.7L4.4 6.1L6.1 4.4L7.7 6.0L8.7 5.4L9.7 5.0L10.8 4.7L10.8 2.5L13.2 2.5L13.2 4.7L14.3 5.0L15.3 5.4L16.3 6.0L17.9 4.4L19.6 6.1L18.0 7.7L18.6 8.7z',
    'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  ],
  history: ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5', 'M12 7v5l4 2'],
  copy: ['M9 9h11v11H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
  'copy-plus': ['M9 9h11v11H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1', 'M14.5 11.5v6', 'M11.5 14.5h6'],
  'clipboard-paste': ['M9 4H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2', 'M9 2h6v4H9z', 'M12 11v6', 'M9 14l3 3 3-3'],
  trash: ['M3 6h18', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6', 'M10 11v6', 'M14 11v6'],
  lock: ['M4 11h16v10H4z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  'lock-open': ['M4 11h16v10H4z', 'M8 11V7a4 4 0 0 1 7.5-2'],
  'arrow-left': ['M19 12H5', 'M12 19l-7-7 7-7'],
  'arrow-right': ['M5 12h14', 'M12 5l7 7-7 7'],
  'arrow-up': ['M12 19V5', 'M5 12l7-7 7 7'],
  'arrow-down': ['M12 5v14', 'M19 12l-7 7-7-7'],
  'arrow-left-to-line': ['M5 3v18', 'M21 12H9', 'M13 7l-5 5 5 5'],
  'arrow-right-to-line': ['M19 3v18', 'M3 12h12', 'M11 7l5 5-5 5'],
  'arrow-up-to-line': ['M3 5h18', 'M12 21V9', 'M7 13l5-5 5 5'],
  'arrow-down-to-line': ['M3 19h18', 'M12 3v12', 'M7 11l5 5 5-5'],
  'move-horizontal': ['M8 7l-5 5 5 5', 'M16 7l5 5-5 5', 'M3 12h18'],
  'move-vertical': ['M7 8l5-5 5 5', 'M7 16l5 5 5-5', 'M12 3v18'],
  'align-left': ['M4 6h16', 'M4 12h10', 'M4 18h14'],
  'align-center': ['M4 6h16', 'M7 12h10', 'M5 18h14'],
  'align-right': ['M4 6h16', 'M10 12h10', 'M6 18h14'],
  'align-start-vertical': ['M4 3v18', 'M9 7h9', 'M9 12h12', 'M9 17h6'],
  'align-center-vertical': ['M12 3v18', 'M7 7h10', 'M5 12h14', 'M8 17h8'],
  'align-end-vertical': ['M20 3v18', 'M6 7h9', 'M3 12h12', 'M9 17h6'],
  'align-start-horizontal': ['M3 4h18', 'M7 9v9', 'M12 9v12', 'M17 9v6'],
  'align-center-horizontal': ['M3 12h18', 'M7 7v10', 'M12 5v14', 'M17 8v8'],
  'align-end-horizontal': ['M3 20h18', 'M7 6v9', 'M12 3v12', 'M17 9v6'],
  'distribute-horizontal': ['M4 5v14', 'M12 5v14', 'M20 5v14'],
  'distribute-vertical': ['M5 4h14', 'M5 12h14', 'M5 20h14'],
  'alert-triangle': ['M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z', 'M12 9v4', 'M12 17h.01'],
  image: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8.5 7a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3', 'M21 15l-5-5L5 21'],
  keyboard: ['M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z', 'M6 10h.01', 'M10 10h.01', 'M14 10h.01', 'M18 10h.01', 'M6 14h.01', 'M18 14h.01', 'M9 14h6'],
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  'file-text': ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6', 'M16 13H8', 'M16 17H8', 'M10 9H8'],
  file: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6'],
  folder: ['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'],
  ruler: ['M3 17L17 3l4 4L7 21l-4-4z', 'M8 12l2 2', 'M11 9l2 2', 'M14 6l2 2'],
  target: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10', 'M12 11h.01'],
  pencil: ['M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z', 'M15 5l4 4'],
  shapes: ['M8 3l5.5 9h-11z', 'M17 13a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9', 'M3 16h7v7H3z'],
  link: ['M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7', 'M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7'],
  bot: ['M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z', 'M12 8V4', 'M12 2.5h.01', 'M9 13h.01', 'M15 13h.01', 'M9.5 17h5'],
  'check-circle': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M8.5 12.5l2.5 2.5 4.5-5'],
  'x-circle': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M9.5 9.5l5 5', 'M14.5 9.5l-5 5'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M12 11v5', 'M12 8h.01'],
  scissors: ['M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6', 'M20 4L8.1 15.9', 'M14.5 14.5L20 20', 'M8.1 8.1L12 12'],
  palette: ['M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-2 0-.6-.2-1-.6-1.4-.3-.4-.4-.8-.4-1.2 0-1.1.9-2 2-2h2.2A4.8 4.8 0 0 0 22 9.6C21.6 5.9 17.2 3 12 3z', 'M7.5 10.5h.01', 'M12 7.5h.01', 'M16.5 10.5h.01'],
  wrench: ['M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z'],
  dices: ['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M8 8h.01', 'M16 8h.01', 'M12 12h.01', 'M8 16h.01', 'M16 16h.01'],
  crosshair: ['M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14', 'M12 2v3', 'M12 19v3', 'M2 12h3', 'M19 12h3'],
  layers: ['M12 2 2 7l10 5 10-5z', 'M2 12l10 5 10-5', 'M2 17l10 5 10-5'],
  rocket: [
    'M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9-.8-.8-2.1-.8-2.9-.1z',
    'M12 15l-3-3a22 22 0 0 1 2-4A12.8 12.8 0 0 1 22 2c0 2.7-.9 7.5-6 11a22.4 22.4 0 0 1-4 2z',
    'M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0',
    'M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5',
  ],
  loader: ['M21 12a9 9 0 1 1-6.2-8.6'],
  sun: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8', 'M12 2v2', 'M12 20v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M2 12h2', 'M20 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
  moon: ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
  flask: ['M10 2v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8V2', 'M8.5 2h7', 'M7 15h10'],
  repeat: ['M17 2l4 4-4 4', 'M3 11v-1a4 4 0 0 1 4-4h14', 'M7 22l-4-4 4-4', 'M21 13v1a4 4 0 0 1-4 4H3'],
  shuffle: ['M16 3h5v5', 'M4 20L21 3', 'M21 16v5h-5', 'M15 15l6 6', 'M4 4l5 5'],
  undo: ['M9 14L4 9l5-5', 'M4 9h10.5a5.5 5.5 0 0 1 0 11H11'],
  redo: ['M15 14l5-5-5-5', 'M20 9H9.5a5.5 5.5 0 0 0 0 11H13'],
  'rotate-ccw': ['M3 12a9 9 0 1 0 3-6.7L3 8', 'M3 3v5h5'],
  'refresh-cw': ['M21 4v6h-6', 'M3 20v-6h6', 'M5 9a8 8 0 0 1 13.6-3.4L21 8', 'M3 16l2.4 2.4A8 8 0 0 0 19 15'],
  minus: ['M5 12h14'],
  plus: ['M12 5v14', 'M5 12h14'],
  type: ['M4 7V5h16v2', 'M12 5v14', 'M9 19h6'],
  rainbow: ['M2 20a10 10 0 0 1 20 0', 'M6 20a6 6 0 0 1 12 0', 'M10 20a2 2 0 0 1 4 0'],
  circle: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],
  square: ['M4 4h16v16H4z'],
} as const

export type IconName = keyof typeof ICON_PATHS

/** toast 选项：图标一律传 SVG 图标名，文案保持纯文本（不再用 emoji 前缀表达类型） */
export interface ToastOptions { thumb?: string; icon?: IconName; filled?: boolean }
export type NotifyFn = (msg: string, opts?: ToastOptions) => void

// 旧 toast 文案的 emoji 前缀到图标的映射（兼容层，保留勿删）：全站调用点已改传 icon 参数、文案纯文本，
// 这里只兜底历史遗留/外部注入的带前缀字符串，渲染时剥掉前缀换成 SVG 图标，用户看不到 emoji。
const TOAST_PREFIX_ICONS: [string, IconName, boolean?][] = [
  ['⚠️', 'alert-triangle'],
  ['⚠', 'alert-triangle'],
  ['❌', 'x-circle'],
  ['✅', 'check-circle'],
  ['📌', 'star', true],
  ['☆', 'star'],
  ['💾', 'save'],
  ['ℹ️', 'info'],
  ['🔒', 'lock'],
  ['🖼️', 'image'],
  ['🖼', 'image'],
  ['🕘', 'history'],
  ['📐', 'ruler'],
  ['🧩', 'shapes'],
  ['🧮', 'layers'],
  ['🔧', 'wrench'],
  ['🗑️', 'trash'],
  ['🗑', 'trash'],
  ['✏️', 'pencil'],
  ['⛶', 'maximize'],
  ['↺', 'rotate-ccw'],
]

export function parseToastPrefix(msg: string): { msg: string; icon?: IconName; filled?: boolean } {
  for (const [prefix, icon, filled] of TOAST_PREFIX_ICONS) {
    if (msg.startsWith(prefix)) return { msg: msg.slice(prefix.length).replace(/^\s+/, ''), icon, filled }
  }
  return { msg }
}
