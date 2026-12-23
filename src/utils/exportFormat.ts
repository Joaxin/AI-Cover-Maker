// 导出格式的唯一口径：扩展名 / MIME / 质量参数是否适用 / 体积估算系数。
// 纯函数零 DOM 依赖，单张、批量、复制图片与单测共用，避免各处各写一份映射表漂移。

/** 位图导出格式（HTML 是矢量文档，不在此列） */
export type ImageExportFormat = 'png' | 'jpeg' | 'webp'

export const IMAGE_FORMATS: ImageExportFormat[] = ['png', 'jpeg', 'webp']

const EXT: Record<ImageExportFormat, string> = { png: 'png', jpeg: 'jpg', webp: 'webp' }
const MIME: Record<ImageExportFormat, string> = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp' }

export function formatExt(format: ImageExportFormat): string {
  return EXT[format]
}

export function formatMime(format: ImageExportFormat): string {
  return MIME[format]
}

/** 质量滑杆只对有损格式有意义；PNG 无损，传了也被编码器忽略 */
export function formatUsesQuality(format: ImageExportFormat): boolean {
  return format === 'jpeg' || format === 'webp'
}

export function isImageExportFormat(v: unknown): v is ImageExportFormat {
  return v === 'png' || v === 'jpeg' || v === 'webp'
}

/**
 * dataURL 的实际 MIME 是否与目标格式一致。
 * canvas.toDataURL 遇到不支持的格式（如旧 Safari 编 WebP）会静默回退 PNG，
 * 不查这一道就会把 PNG 字节写进 .webp 文件名里，拿到文件的人打不开还查不出原因。
 */
export function dataUrlMatchesFormat(dataUrl: string, format: ImageExportFormat): boolean {
  return dataUrl.startsWith(`data:${MIME[format]};`) || dataUrl.startsWith(`data:${MIME[format]},`)
}

/** 粗估文件大小（字节）：只给弹窗一个量级参考，口径与旧版 JPEG/PNG 估算保持一致，WebP 按同质量约 JPEG 的 0.7 倍 */
export function estimateImageBytes(format: ImageExportFormat, pixels: number, quality: number): number {
  if (format === 'png') return pixels * 1.5
  const jpegBytes = (pixels * 3 * quality) / 10
  return format === 'webp' ? jpegBytes * 0.7 : jpegBytes
}
