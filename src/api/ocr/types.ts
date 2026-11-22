/**
 * OCR 原始契约类型与前端稳定视图模型。
 *
 * 说明：后端 #2 的最终字段路径尚未在需求/设计文档中闭环，原始类型以可选字段
 * 和索引签名承接差异；页面只消费下方 `OcrResultView` 等稳定模型。
 */

export type OcrLang = 'zh-Hans' | 'zh-Hant' | 'en'

export type OcrSourceKind = 'image' | 'pdf' | 'converted' | 'unknown'

export type OcrPreviewIssue = 'disabled' | 'missing' | 'unsupported' | 'load-error'

export interface OcrRecognizeParams {
  lang: OcrLang[]
  withPreview: boolean
  withBox: boolean
}

/** 四点坐标；数值单位以几何坐标原样传入，不在前端做单位换算。 */
export interface OcrPointView {
  x: number
  y: number
}

/** OcrBlockVO：坐标/置信度字段保持宽松，由适配层归一化。 */
export interface OcrBlockVO {
  id?: string | number
  text?: string
  confidence?: number | string
  pageNo?: number
  box?: unknown
  points?: unknown
  polygon?: unknown
  vertices?: unknown
  coordinates?: unknown
  quad?: unknown
  [key: string]: unknown
}

/** OcrPageVO：预览/PDF 源地址字段名待后端确认，按别名防御读取。 */
export interface OcrPageVO {
  pageNo?: number
  page?: number
  previewUrl?: string
  imageUrl?: string
  pageImageUrl?: string
  pngUrl?: string
  thumbnailUrl?: string
  thumbUrl?: string
  pdfUrl?: string
  sourceUrl?: string
  documentUrl?: string
  fileType?: string
  previewType?: string
  blocks?: OcrBlockVO[]
  lines?: OcrBlockVO[]
  [key: string]: unknown
}

/** OcrRecognizeRespVO：页数/耗时字段口径待后端确认，不做单位猜测。 */
export interface OcrRecognizeRespVO {
  id?: string | number
  taskId?: string | number
  fileName?: string
  fileType?: string
  pages?: OcrPageVO[]
  pageCount?: number
  totalPages?: number
  elapsedMs?: number
  durationMs?: number
  costMs?: number
  duration?: number | string
  elapsed?: number | string
  withPreview?: boolean
  withBox?: boolean
  pdfUrl?: string
  sourceUrl?: string
  documentUrl?: string
  [key: string]: unknown
}

/** 历史列表行；字段以最终契约为准，适配层保留原始值。 */
export interface OcrHistoryVO {
  id?: string | number
  taskId?: string | number
  fileName?: string
  name?: string
  file?: string
  createTime?: string
  recognizeTime?: string
  time?: string
  pageCount?: number
  pages?: number
  pageNo?: number
  elapsedMs?: number
  durationMs?: number
  costMs?: number
  duration?: number | string
  status?: number | string
  lang?: string
  language?: string
  result?: OcrRecognizeRespVO
  data?: OcrRecognizeRespVO
  [key: string]: unknown
}

export interface OcrBlockView {
  /** 页面内稳定唯一标识，用于文本-框联动。 */
  id: string
  text: string
  originalText: string
  box?: OcrPointView[]
  confidenceText?: string
  raw: OcrBlockVO
}

export interface OcrPreviewView {
  url?: string
  thumbnailUrl?: string
  issue?: OcrPreviewIssue
}

export interface OcrPageView {
  pageNo: number
  preview: OcrPreviewView
  blocks: OcrBlockView[]
  raw: OcrPageVO
}

/** 页面组件只依赖该稳定模型，不直接读取原始 VO。 */
export interface OcrResultView {
  taskId: string
  fileName?: string
  sourceKind: OcrSourceKind
  pageCount: number
  /** 耗时原始展示值，不追加未经确认的单位。 */
  durationText?: string
  withPreview: boolean
  withBox: boolean
  /** PDF 详览源：优先后端契约字段；缺失时可为本模块创建的本地对象 URL。 */
  pdfSourceUrl?: string
  /** 是否由本模块创建 pdfSourceUrl，用于释放。 */
  ownsPdfSourceUrl: boolean
  pages: OcrPageView[]
  raw: OcrRecognizeRespVO
}

export interface OcrHistoryItemView {
  id: string
  fileName: string
  createTime: string
  pageCount: number
  durationText: string
  statusText: string
  lang: string
  raw: OcrHistoryVO
}

export interface OcrHistoryPageView {
  list: OcrHistoryItemView[]
  total: number
}

export interface OcrHistoryQuery {
  pageNo: number
  pageSize: number
}
