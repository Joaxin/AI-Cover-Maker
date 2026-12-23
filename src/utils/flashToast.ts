// 一行式全局提示：贴在屏幕底部居中，z 高于所有弹窗，2.6 秒自动消失。
// 用于弹窗内部够不到 App 的 mineToast 的场合（如 DeveloperModal 的复制失败）。
// 图标走内联 SVG 子集（iconPaths）：调用点传 icon 名、文案纯文本；历史带 emoji 前缀的字符串由兼容映射兜底剥掉。
import { ICON_PATHS, parseToastPrefix, type IconName } from './iconPaths'

export function flashToast(msg: string, ms = 2600, icon?: IconName) {
  const parsed = icon ? { msg, icon } : parseToastPrefix(msg)
  const div = document.createElement('div')
  if (parsed.icon) {
    const paths = ICON_PATHS[parsed.icon].map(d => `<path d="${d}"/>`).join('')
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('width', '14')
    svg.setAttribute('height', '14')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.setAttribute('fill', 'none')
    svg.setAttribute('stroke', 'currentColor')
    svg.setAttribute('stroke-width', '1.75')
    svg.setAttribute('stroke-linecap', 'round')
    svg.setAttribute('stroke-linejoin', 'round')
    svg.style.flexShrink = '0'
    svg.innerHTML = paths
    div.appendChild(svg)
  }
  const span = document.createElement('span')
  span.textContent = parsed.msg
  div.appendChild(span)
  div.style.cssText = [
    'position:fixed;left:50%;bottom:48px;transform:translateX(-50%)',
    'z-index:99999;display:flex;align-items:center;gap:6px',
    'background:rgba(31,41,55,.97);border:1px solid #4b5563;border-radius:8px',
    'color:#e5e7eb;font-size:12px;padding:8px 16px;white-space:nowrap',
    'box-shadow:0 10px 25px rgba(0,0,0,.5);pointer-events:none'
  ].join(';')
  document.body.appendChild(div)
  setTimeout(() => div.remove(), ms)
}
