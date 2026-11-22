import { onBeforeUnmount, ref } from 'vue'
import type { AxiosProgressEvent } from 'axios'

import * as OcrApi from '@/api/ocr'
import { inferSourceKind } from '@/api/ocr'
import type { OcrRecognizeParams, OcrResultView } from '@/api/ocr'

export type OcrRecognizeStatus = 'idle' | 'uploading' | 'recognizing' | 'success' | 'error'

/** 唯一持有识别请求状态、取消句柄与本地 PDF 对象 URL 的状态机。 */
export const useOcrRecognize = () => {
  const status = ref<OcrRecognizeStatus>('idle')
  const progress = ref(0)
  const error = ref('')
  const result = ref<OcrResultView | null>(null)

  let controller: AbortController | null = null
  let localPdfUrl: string | null = null

  const releasePdfUrl = () => {
    if (localPdfUrl) URL.revokeObjectURL(localPdfUrl)
    localPdfUrl = null
  }

  const reset = () => {
    controller?.abort()
    controller = null
    releasePdfUrl()
    result.value = null
    status.value = 'idle'
    progress.value = 0
    error.value = ''
  }

  const loadResult = (next: OcrResultView) => {
    reset()
    result.value = next
    status.value = 'success'
    progress.value = 100
  }

  const cancel = () => {
    if (!controller) return
    controller.abort()
    controller = null
    releasePdfUrl()
    status.value = 'idle'
    progress.value = 0
    error.value = ''
  }

  const submit = async (files: File[], params: OcrRecognizeParams) => {
    if (status.value === 'uploading' || status.value === 'recognizing') return
    reset()
    status.value = 'uploading'
    controller = new AbortController()
    const currentController = controller

    const pdfFile = files.find((file) => inferSourceKind(file.name) === 'pdf')
    if (pdfFile) localPdfUrl = URL.createObjectURL(pdfFile)

    try {
      const next = await OcrApi.recognizeOcr(files, params, {
        signal: currentController.signal,
        pdfSourceUrl: localPdfUrl ?? undefined,
        ownsPdfSourceUrl: Boolean(localPdfUrl),
        onUploadProgress: (event: AxiosProgressEvent) => {
          if (currentController.signal.aborted) return
          const percent = event.progress ? Math.min(100, Math.round(event.progress * 100)) : 0
          progress.value = percent
          if (percent >= 100 && status.value === 'uploading') status.value = 'recognizing'
        }
      })
      if (currentController.signal.aborted) return
      result.value = next
      status.value = 'success'
      progress.value = 100
    } catch (submitError) {
      if (currentController.signal.aborted) return
      error.value =
        submitError instanceof Error ? submitError.message : '识别失败，请修改文件参数后重试'
      status.value = 'error'
      releasePdfUrl()
    } finally {
      if (controller === currentController) controller = null
    }
  }

  onBeforeUnmount(reset)

  return {
    status,
    progress,
    error,
    result,
    submit,
    cancel,
    reset,
    loadResult
  }
}
