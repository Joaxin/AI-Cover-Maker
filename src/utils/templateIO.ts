// src/utils/templateIO.ts
// 模板导入/导出对外入口（facade）：实现按域拆到 templateExport / templateValidate / templateImport，
// 此处 re-export 保持既有 import 路径与对外接口不变。
export { serializeTemplateToTs, downloadTextFile } from './templateExport'
export { validateTemplateShape } from './templateValidate'
export { parseTemplateJson, parseTemplateBatch } from './templateImport'
