import type { AxiosProgressEvent } from 'axios'

import request from '@/config/axios'
import type {
  OcrBlockVO,
  OcrHistoryItemView,
  OcrHistoryPageView,
  OcrHistoryQuery,
  OcrHistoryVO,
  OcrLang,
  OcrPageVO,
  OcrPageView,
  OcrPointView,
  OcrPreviewIssue,
  OcrRecognizeParams,
  OcrRecognizeRespVO,
  OcrResultView,
  OcrSourceKind
} from './types'

export * from './types'

/** Q7 待确认：菜单数据未落库前仅作为前端建议权限位。 */
export const OCR_PERMISSION = 'ocr:recognize'

export const OCR_API = {
  recognize: '/ocr/recognize',
  /** O-5 待确认：历史列表路径、分页参数与返回结构以后端 #2 为准。 */
  history: '/ocr/history/page',
  /** O-5 待确认：历史结果详情地址；历史行内已有 result 时优先使用行内结果。 */
  detail: '/ocr/recognize/detail'
} as const

export const OCR_LANG_OPTIONS: { label: string; value: OcrLang }[] = [
  { label: '简体中文', value: 'zh-Hans' },
  { label: '繁体中文', value: 'zh-Hant' },
  { label: '英文', value: 'en' }
]

/** 3A：展示顺序与请求顺序解耦，默认请求值固定为 en,zh-Hans,zh-Hant。 */
export const DEFAULT_LANGS: OcrLang[] = ['en', 'zh-Hans', 'zh-Hant']

/** O-4 待确认：默认值暂按常见预览/坐标开启场景设置，集中在此处便于单点调整。 */
export const OCR_DEFAULTS = {
  withPreview: true,
  withBox: true
} as const

/** O-3/O-4 待确认：FormData 字段名与布尔序列化集中在此处。 */
export const OCR_FORM_KEYS = {
  files: 'files',
  lang: 'lang',
  withPreview: 'withPreview',
  withBox: 'withBox'
} as const

interface OcrWrappedResponse<T> {
  code?: number | string
  msg?: string
  data?: T
}

export interface OcrRecognizeOptions {
  onUploadProgress?: (event: AxiosProgressEvent) => void
  signal?: AbortSignal
  /** O-6 待确认：后端未提供 PDF 源时，可传入本地对象 URL。 */
  pdfSourceUrl?: string
  ownsPdfSourceUrl?: boolean
}

interface NormalizeOptions {
  withPreview?: boolean
  withBox?: boolean
  fileName?: string
  sourceKind?: OcrSourceKind
  pdfSourceUrl?: string
  ownsPdfSourceUrl?: boolean
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const pickString = (...values: unknown[]): string | undefined => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  }
  return undefined
}

const pickNumber = (...values: unknown[]): number | undefined => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return undefined
}

/** 耗时字段单位未确认（O-9）：原样展示，不追加 ms/s。 */
const pickDurationText = (...sources: Record<string, unknown>[]): string | undefined => {
  for (const source of sources) {
    const value =
      source.elapsedMs ?? source.durationMs ?? source.costMs ?? source.duration ?? source.elapsed
    if (value !== undefined && value !== null && value !== '') return String(value)
  }
  return undefined
}

const isSuccessCode = (code: number | string | undefined): boolean =>
  code === undefined || code === 0 || code === 200 || code === '0' || code === '200'

/** request.upload 返回 { code, msg, data }；request.get 返回 data，这里统一兼容。 */
const unwrapPayload = <T>(value: unknown): T => {
  if (isRecord(value) && 'code' in value) {
    const envelope = value as OcrWrappedResponse<T>
    if (!isSuccessCode(envelope.code)) {
      throw new Error(pickString(envelope.msg) || '后端返回业务错误，请调整参数后重试')
    }
    return (envelope.data ?? value) as T
  }
  return value as T
}

const toReadableError = (error: unknown, fallback: string): Error => {
  if (error instanceof Error && error.message && error.message !== 'error') return error
  if (typeof error === 'string' && error && error !== 'error') return new Error(error)
  if (isRecord(error)) {
    const message = pickString(error.msg, error.message)
    if (message) return new Error(message)
  }
  return new Error(fallback)
}

export const orderLangs = (langs: OcrLang[]): OcrLang[] => {
  const selected = new Set(langs)
  return DEFAULT_LANGS.filter((lang) => selected.has(lang))
}

const OCR_IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'bmp', 'webp', 'gif', 'heic'])
const OCR_CONVERTED_EXTENSIONS = new Set(['tif', 'tiff', 'svg'])

export const inferSourceKind = (input?: string): OcrSourceKind => {
  if (!input) return 'unknown'
  const value = input.trim().toLowerCase()
  const extension = value.match(/\.([a-z0-9]+)(?:\?|$)/)?.[1]
  if (extension === 'pdf') return 'pdf'
  if (extension && OCR_CONVERTED_EXTENSIONS.has(extension)) return 'converted'
  if (extension && OCR_IMAGE_EXTENSIONS.has(extension)) return 'image'
  if (value.startsWith('application/pdf')) return 'pdf'
  if (value.startsWith('image/tiff') || value.includes('svg+xml')) return 'converted'
  if (value.startsWith('image/')) return 'image'
  return 'unknown'
}

export const buildRecognizeFormData = (files: File[], params: OcrRecognizeParams): FormData => {
  const formData = new FormData()
  files.forEach((file) => formData.append(OCR_FORM_KEYS.files, file, file.name))
  const langs = orderLangs(params.lang)
  formData.append(OCR_FORM_KEYS.lang, (langs.length ? langs : DEFAULT_LANGS).join(','))
  formData.append(OCR_FORM_KEYS.withPreview, String(params.withPreview))
  formData.append(OCR_FORM_KEYS.withBox, String(params.withBox))
  return formData
}

const toPoint = (value: unknown, depth = 0): OcrPointView | undefined => {
  if (depth > 2) return undefined
  if (Array.isArray(value) && value.length >= 2) {
    const x = pickNumber(value[0])
    const y = pickNumber(value[1])
    return x === undefined || y === undefined ? undefined : { x, y }
  }
  if (typeof value === 'string') {
    const [x, y] = value.split(',')
    const pointX = pickNumber(x)
    const pointY = pickNumber(y)
    return pointX === undefined || pointY === undefined ? undefined : { x: pointX, y: pointY }
  }
  if (!isRecord(value)) return undefined
  const x = pickNumber(value.x, value.X, value.left, value.x1)
  const y = pickNumber(value.y, value.Y, value.top, value.y1)
  if (x !== undefined && y !== undefined) return { x, y }
  const nested =
    value.point ?? value.position ?? value.coordinate ?? value.xy ?? value.start ?? value.end
  return nested ? toPoint(nested, depth + 1) : undefined
}

const samePoint = (a: OcrPointView, b: OcrPointView): boolean =>
  Math.abs(a.x - b.x) < 0.001 && Math.abs(a.y - b.y) < 0.001

const rectPoints = (x: number, y: number, width: number, height: number): OcrPointView[] => [
  { x, y },
  { x: x + width, y },
  { x: x + width, y: y + height },
  { x, y: y + height }
]

/** O-3 待确认：兼容常见四点/外接矩形表达，非法坐标只降级当前块。 */
export const normalizeBox = (value: unknown, depth = 0): OcrPointView[] | undefined => {
  if (value === undefined || value === null || value === '' || depth > 2) return undefined

  if (Array.isArray(value)) {
    if (value.length === 4 && value.every((item) => typeof item === 'number')) {
      const [x, y, width, height] = value as number[]
      return rectPoints(x, y, width, height)
    }
    if (value.length === 8 && value.every((item) => typeof item === 'number')) {
      const numbers = value as number[]
      const points: OcrPointView[] = []
      for (let index = 0; index < numbers.length; index += 2) {
        points.push({ x: numbers[index], y: numbers[index + 1] })
      }
      return points.length === 4 ? points : undefined
    }
    const points = value
      .map((item) => toPoint(item))
      .filter((item): item is OcrPointView => item !== undefined)
    const withoutClosingPoint =
      points.length === 5 && samePoint(points[0], points[4]) ? points.slice(0, 4) : points
    return withoutClosingPoint.length === 4 ? withoutClosingPoint : undefined
  }

  if (isRecord(value)) {
    const nested =
      value.points ??
      value.box ??
      value.polygon ??
      value.vertices ??
      value.coordinates ??
      value.quad ??
      value.bounds ??
      value.bbox
    if (nested && nested !== value) {
      const nestedResult = normalizeBox(nested, depth + 1)
      if (nestedResult) return nestedResult
    }
    const x = pickNumber(value.x, value.left)
    const y = pickNumber(value.y, value.top)
    const width = pickNumber(value.width, value.w)
    const height = pickNumber(value.height, value.h)
    if (x !== undefined && y !== undefined && width !== undefined && height !== undefined) {
      return rectPoints(x, y, width, height)
    }
  }

  return undefined
}

const pickPreviewIssue = (
  sourceKind: OcrSourceKind,
  withPreview: boolean,
  url?: string
): OcrPreviewIssue | undefined => {
  if (!withPreview) return 'disabled'
  if (!url) return 'missing'
  if (sourceKind === 'converted' && /\.(tif|tiff|svg)(\?|$)/.test(url.toLowerCase())) {
    return 'unsupported'
  }
  return undefined
}

const normalizePage = (
  page: OcrPageVO,
  index: number,
  context: {
    taskId: string
    sourceKind: OcrSourceKind
    withPreview: boolean
    withBox: boolean
  }
): OcrPageView => {
  const pageNo = pickNumber(page.pageNo, page.page) ?? index + 1
  const url = pickString(page.previewUrl, page.imageUrl, page.pageImageUrl, page.pngUrl)
  const thumbnailUrl = pickString(page.thumbnailUrl, page.thumbUrl, page.previewUrl)
  const rawBlocks = Array.isArray(page.blocks)
    ? page.blocks
    : Array.isArray(page.lines)
      ? page.lines
      : []
  const blocks = rawBlocks.map((block, blockIndex) => {
    const originalText = pickString(block.text, block.content, block.value) ?? ''
    const rawBox =
      block.box ??
      block.points ??
      block.polygon ??
      block.vertices ??
      block.coordinates ??
      block.quad
    return {
      id: pickString(block.id) ?? `${context.taskId}-${pageNo}-${blockIndex + 1}`,
      text: originalText,
      originalText,
      box: context.withBox ? normalizeBox(rawBox) : undefined,
      confidenceText: pickString(block.confidence),
      raw: block as OcrBlockVO
    }
  })

  return {
    pageNo,
    preview: {
      url,
      thumbnailUrl,
      issue: pickPreviewIssue(context.sourceKind, context.withPreview, url)
    },
    blocks,
    raw: page
  }
}

/** API 层归一化：页面不感知原始字段别名和缺省行为。 */
export const normalizeRecognizeResp = (
  payload: unknown,
  options: NormalizeOptions = {}
): OcrResultView => {
  const raw = (isRecord(payload) ? payload : {}) as OcrRecognizeRespVO
  const taskId = pickString(raw.taskId, raw.id) ?? `ocr-local-${Date.now()}`
  const sourceKindCandidates = [
    options.sourceKind,
    inferSourceKind(raw.fileType),
    inferSourceKind(options.fileName)
  ]
  const sourceKind =
    sourceKindCandidates.find((kind): kind is OcrSourceKind =>
      Boolean(kind && kind !== 'unknown')
    ) ?? 'unknown'
  const withPreview = options.withPreview ?? raw.withPreview ?? OCR_DEFAULTS.withPreview
  const withBox = options.withBox ?? raw.withBox ?? OCR_DEFAULTS.withBox
  const rawPages = Array.isArray(raw.pages) ? raw.pages : []
  const pages = rawPages.map((page, index) =>
    normalizePage(page, index, { taskId, sourceKind, withPreview, withBox })
  )
  const pdfSourceUrl =
    pickString(raw.pdfUrl, raw.sourceUrl, raw.documentUrl) ?? options.pdfSourceUrl

  return {
    taskId,
    fileName: pickString(raw.fileName, options.fileName),
    sourceKind,
    pageCount: pickNumber(raw.pageCount, raw.totalPages) ?? pages.length,
    durationText: pickDurationText(raw),
    withPreview,
    withBox,
    pdfSourceUrl,
    ownsPdfSourceUrl: Boolean(options.ownsPdfSourceUrl && !raw.pdfUrl && !raw.sourceUrl),
    pages,
    raw
  }
}

const normalizeHistoryRow = (raw: OcrHistoryVO, index: number): OcrHistoryItemView => {
  const status = pickString(raw.status) ?? 'UNKNOWN'
  return {
    id: pickString(raw.id, raw.taskId) ?? String(index + 1),
    fileName: pickString(raw.fileName, raw.name, raw.file) ?? '未命名文件',
    createTime: pickString(raw.createTime, raw.recognizeTime, raw.time) ?? '',
    pageCount: pickNumber(raw.pageCount, raw.pages, raw.pageNo) ?? 0,
    durationText: pickDurationText(raw) ?? '',
    statusText: status,
    lang: pickString(raw.lang, raw.language) ?? '',
    raw
  }
}

export const normalizeHistoryPage = (payload: unknown): OcrHistoryPageView => {
  if (Array.isArray(payload)) {
    const list = payload.map((item, index) => normalizeHistoryRow(item as OcrHistoryVO, index))
    return { list, total: list.length }
  }
  const raw = isRecord(payload) ? payload : {}
  const rawList = raw.list ?? raw.records ?? raw.rows ?? []
  const list = Array.isArray(rawList)
    ? rawList.map((item, index) => normalizeHistoryRow(item as OcrHistoryVO, index))
    : []
  return { list, total: pickNumber(raw.total, raw.count) ?? list.length }
}

/** 历史行内已有结果时直接复用，避免依赖尚未确认的详情接口。 */
export const resultFromHistoryRow = (row: OcrHistoryItemView): OcrResultView | undefined => {
  const nested = row.raw.result ?? row.raw.data
  if (!nested || !Array.isArray(nested.pages)) return undefined
  return normalizeRecognizeResp(nested, {
    fileName: row.fileName,
    sourceKind: inferSourceKind(row.fileName)
  })
}

export const recognizeOcr = async (
  files: File[],
  params: OcrRecognizeParams,
  options: OcrRecognizeOptions = {}
): Promise<OcrResultView> => {
  const data = buildRecognizeFormData(files, params)
  let response: unknown
  try {
    response = await request.upload<OcrWrappedResponse<OcrRecognizeRespVO>>({
      url: OCR_API.recognize,
      data,
      onUploadProgress: options.onUploadProgress,
      signal: options.signal
    })
  } catch (error) {
    throw toReadableError(error, '识别请求失败，请检查网络或稍后重试')
  }
  const payload = unwrapPayload<OcrRecognizeRespVO>(response)
  return normalizeRecognizeResp(payload, {
    withPreview: params.withPreview,
    withBox: params.withBox,
    fileName: files[0]?.name,
    sourceKind: inferSourceKind(files[0]?.name),
    pdfSourceUrl: options.pdfSourceUrl,
    ownsPdfSourceUrl: options.ownsPdfSourceUrl
  })
}

export const getOcrHistoryPage = async (params: OcrHistoryQuery): Promise<OcrHistoryPageView> => {
  let response: unknown
  try {
    response = await request.get<unknown>({ url: OCR_API.history, params })
  } catch (error) {
    throw toReadableError(error, '识别历史加载失败，请稍后重试')
  }
  return normalizeHistoryPage(unwrapPayload(response))
}

export const getOcrRecognizeDetail = async (id: string): Promise<OcrResultView> => {
  let response: unknown
  try {
    response = await request.get<unknown>({ url: OCR_API.detail, params: { id } })
  } catch (error) {
    throw toReadableError(error, '历史结果加载失败，请稍后重试')
  }
  const payload = unwrapPayload<OcrRecognizeRespVO>(response)
  return normalizeRecognizeResp(payload)
}
