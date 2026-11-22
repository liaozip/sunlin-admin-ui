import type { OcrResultView } from '@/api/ocr'

export type OcrEditedTexts = Record<string, string>

const timestamp = (): string => new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)

const safeFileName = (name?: string): string =>
  (name ?? 'ocr').replace(/[\\/:*?"<>|]/g, '_').slice(0, 60)

/** UTF-8 BOM 提升 Windows 文本工具中的中文兼容性；命名规则 O-8 待产品最终确认。 */
const triggerDownload = (content: string, fileName: string, mimeType: string) => {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.style.display = 'none'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const createEditedTextMap = (result: OcrResultView): OcrEditedTexts => {
  const edits: OcrEditedTexts = {}
  result.pages.forEach((page) => {
    page.blocks.forEach((block) => {
      edits[block.id] = block.text
    })
  })
  return edits
}

export const exportOcrTxt = (result: OcrResultView, edits: OcrEditedTexts): void => {
  const header = [
    `任务 ID：${result.taskId}`,
    result.fileName ? `文件名：${result.fileName}` : '',
    `页数：${result.pageCount}`,
    result.durationText ? `耗时：${result.durationText}` : '',
    ''
  ].filter((line, index, lines) => line !== '' || index === lines.length - 1)

  const body = result.pages.map((page) => {
    const texts = page.blocks.map((block) => edits[block.id] ?? block.text)
    return [`===== 第 ${page.pageNo} 页 =====`, ...texts, ''].join('\n')
  })

  triggerDownload(
    `\uFEFF${[...header, ...body].join('\n')}`,
    `ocr-${safeFileName(result.fileName)}-${timestamp()}.txt`,
    'text/plain'
  )
}

export const exportOcrJson = (result: OcrResultView, edits: OcrEditedTexts): void => {
  const payload = {
    taskId: result.taskId,
    fileName: result.fileName,
    pageCount: result.pageCount,
    durationText: result.durationText,
    pages: result.pages.map((page) => ({
      pageNo: page.pageNo,
      blocks: page.blocks.map((block) => {
        const currentText = edits[block.id] ?? block.text
        return {
          id: block.id,
          text: currentText,
          originalText: block.originalText,
          editedText: currentText,
          box: block.box,
          confidence: block.confidenceText
        }
      })
    }))
  }

  triggerDownload(
    JSON.stringify(payload, null, 2),
    `ocr-${safeFileName(result.fileName)}-${timestamp()}.json`,
    'application/json'
  )
}
