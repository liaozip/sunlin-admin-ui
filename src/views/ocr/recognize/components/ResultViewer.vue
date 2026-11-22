<template>
  <ContentWrap title="页面预览与识别框">
    <div v-if="!result.pages.length" class="empty-result">
      <el-empty description="暂无可预览的识别页面" />
    </div>

    <div v-else class="result-viewer">
      <div class="page-tabs" role="tablist" aria-label="识别结果页面">
        <button
          v-for="page in result.pages"
          :key="page.pageNo"
          type="button"
          role="tab"
          class="page-tab"
          :class="{ 'is-active': page.pageNo === currentPageNo }"
          :aria-selected="page.pageNo === currentPageNo"
          @click="selectPage(page.pageNo)"
        >
          第 {{ page.pageNo }} 页
          <span v-if="page.blocks.length" class="tab-count">{{ page.blocks.length }} 块</span>
        </button>
      </div>

      <div class="preview-body">
        <div v-if="previewAvailable" ref="stageRef" class="image-stage">
          <img
            ref="imageRef"
            class="preview-image"
            :src="currentPage?.preview.url"
            :alt="`第 ${currentPageNo} 页识别预览`"
            @load="onImageLoad"
            @error="onImageError"
          />
          <canvas
            ref="boxCanvasRef"
            class="box-canvas"
            aria-hidden="true"
            @click="onCanvasClick"
          ></canvas>
          <div v-if="imageFailed" class="stage-fallback" role="status">
            预览加载失败，可查看右侧识别文本或切换页面
          </div>
        </div>

        <div v-else class="preview-placeholder" role="status">
          <Icon icon="ep:picture" class="placeholder-icon" />
          <p>{{ placeholderText }}</p>
        </div>

        <section v-if="isPdf && result.withPreview" class="pdf-section" aria-label="PDF 详览">
          <div class="section-heading">PDF 缩略图</div>
          <div class="thumb-list" role="tablist" aria-label="PDF 页面缩略图">
            <button
              v-for="page in result.pages"
              :key="`thumb-${page.pageNo}`"
              type="button"
              role="tab"
              class="thumb-item"
              :class="{ 'is-active': page.pageNo === currentPageNo }"
              :aria-selected="page.pageNo === currentPageNo"
              :aria-label="`查看第 ${page.pageNo} 页`"
              @click="selectPage(page.pageNo)"
            >
              <img
                v-if="
                  (page.preview.thumbnailUrl || page.preview.url) &&
                  !failedThumbs.includes(page.pageNo)
                "
                :src="page.preview.thumbnailUrl || page.preview.url"
                :alt="`第 ${page.pageNo} 页缩略图`"
                @error="markThumbFailed(page.pageNo)"
              />
              <span v-else>第 {{ page.pageNo }} 页</span>
            </button>
          </div>

          <div class="section-heading">PDF 详览</div>
          <div v-if="hasPdfSource" ref="pdfWrapRef" class="pdf-canvas-wrap">
            <canvas ref="pdfCanvasRef" class="pdf-canvas" aria-label="PDF 页面详览"></canvas>
          </div>
          <el-alert
            v-else
            type="info"
            :closable="false"
            show-icon
            title="后端未提供 PDF 详览源地址，仅显示缩略图与识别文本"
          />

          <div v-if="pdfError" class="pdf-error" role="alert">{{ pdfError }}</div>

          <div class="pdf-nav">
            <el-button
              :disabled="currentPageNo <= firstPageNo"
              aria-label="上一页"
              @click="selectPage(currentPageNo - 1)"
            >
              上一页
            </el-button>
            <span>第 {{ currentPageNo }} / {{ pdfPageCount }} 页</span>
            <el-button
              :disabled="currentPageNo >= lastPageNo"
              aria-label="下一页"
              @click="selectPage(currentPageNo + 1)"
            >
              下一页
            </el-button>
          </div>
        </section>
      </div>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'

import pdfRendererUrl from 'pdfjs-dist/build/pdf.renderer.min.mjs?url'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { OcrPointView, OcrResultView } from '@/api/ocr'

defineOptions({ name: 'ResultViewer' })

const props = defineProps<{
  result: OcrResultView
  highlightBlockId?: string
  activePageNo?: number
}>()

const emit = defineEmits<{
  'select-block': [id: string]
  'update:activePageNo': [pageNo: number]
}>()

interface PdfPageLike {
  getViewport: (params: { scale: number }) => { width: number; height: number }
  render: (params: {
    canvas: HTMLCanvasElement
    viewport: { width: number; height: number }
  }) => PdfRenderTaskLike
}

interface PdfRenderTaskLike {
  promise: Promise<void>
  cancel?: () => void
}

interface PdfDocumentLike {
  numPages: number
  getPage: (pageNo: number) => Promise<PdfPageLike>
}

interface DrawnBox {
  id: string
  points: OcrPointView[]
}

const currentPageNo = ref(props.result.pages[0]?.pageNo ?? 1)
const imageFailed = ref(false)
const imageLoaded = ref(false)
const failedThumbs = ref<number[]>([])
const drawnBoxes = ref<DrawnBox[]>([])
const pdfError = ref('')
const pdfDocument = ref<PdfDocumentLike | null>(null)
const stageRef = ref<HTMLElement | null>(null)
const imageRef = ref<HTMLImageElement | null>(null)
const boxCanvasRef = ref<HTMLCanvasElement | null>(null)
const pdfWrapRef = ref<HTMLElement | null>(null)
const pdfCanvasRef = ref<HTMLCanvasElement | null>(null)

let resizeObserver: ResizeObserver | undefined
let renderTask: PdfRenderTaskLike | null = null
let pdfLoadingTask: { destroy: () => Promise<void> } | null = null
let pdfGeneration = 0

const isPdf = computed(() => props.result.sourceKind === 'pdf')
const hasPdfSource = computed(() => Boolean(props.result.pdfSourceUrl))
const firstPageNo = computed(() => props.result.pages[0]?.pageNo ?? 1)
const lastPageNo = computed(
  () => props.result.pages[props.result.pages.length - 1]?.pageNo ?? firstPageNo.value
)
const pdfPageCount = computed(() => pdfDocument.value?.numPages ?? props.result.pageCount)

const currentPage = computed(() =>
  props.result.pages.find((page) => page.pageNo === currentPageNo.value)
)

const previewAvailable = computed(
  () =>
    Boolean(props.result.withPreview) &&
    Boolean(currentPage.value?.preview.url) &&
    !currentPage.value?.preview.issue &&
    !imageFailed.value
)

const placeholderText = computed(() => {
  if (!props.result.withPreview || currentPage.value?.preview.issue === 'disabled') {
    return '本次请求未生成预览图（withPreview=false），可查看识别文本'
  }
  if (currentPage.value?.preview.issue === 'unsupported') {
    return '预览不可用：后端未提供转换后的 PNG，可查看识别文本'
  }
  if (imageFailed.value) return '预览加载失败，可切换页面或查看识别文本'
  return '预览不可用：后端未提供该页预览地址，可查看识别文本'
})

const pointInPolygon = (point: OcrPointView, polygon: OcrPointView[]): boolean => {
  let inside = false
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const current = polygon[index]
    const before = polygon[previous]
    const intersects =
      current.y > point.y !== before.y > point.y &&
      point.x <
        ((before.x - current.x) * (point.y - current.y)) / (before.y - current.y) + current.x
    if (intersects) inside = !inside
  }
  return inside
}

const drawBoxes = () => {
  const canvas = boxCanvasRef.value
  const image = imageRef.value
  if (!canvas || !image || !imageLoaded.value || !currentPage.value) return

  const width = image.clientWidth
  const height = image.clientHeight
  if (!width || !height) return

  const ratio = window.devicePixelRatio || 1
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)

  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)

  const scaleX = width / (image.naturalWidth || width)
  const scaleY = height / (image.naturalHeight || height)
  const boxes: DrawnBox[] = []

  if (props.result.withBox) {
    currentPage.value.blocks.forEach((block) => {
      if (!block.box) return
      const points = block.box.map((point) => ({
        x: point.x * scaleX,
        y: point.y * scaleY
      }))
      const highlighted = block.id === props.highlightBlockId
      context.beginPath()
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y)
        else context.lineTo(point.x, point.y)
      })
      context.closePath()
      context.fillStyle = highlighted ? 'rgba(64, 158, 255, 0.22)' : 'rgba(103, 194, 58, 0.1)'
      context.strokeStyle = highlighted ? '#409eff' : '#67c23a'
      context.lineWidth = highlighted ? 3 : 2
      context.fill()
      context.stroke()
      boxes.push({ id: block.id, points })
    })
  }
  drawnBoxes.value = boxes
}

const observeStage = () => {
  resizeObserver?.disconnect()
  const stage = stageRef.value
  if (!stage || typeof ResizeObserver === 'undefined') return
  resizeObserver = new ResizeObserver(() => drawBoxes())
  resizeObserver.observe(stage)
}

const onImageLoad = () => {
  imageFailed.value = false
  imageLoaded.value = true
  nextTick(() => {
    observeStage()
    drawBoxes()
  })
}

const onImageError = () => {
  imageFailed.value = true
  imageLoaded.value = false
  drawnBoxes.value = []
}

const markThumbFailed = (pageNo: number) => {
  if (!failedThumbs.value.includes(pageNo)) failedThumbs.value.push(pageNo)
}

const onCanvasClick = (event: MouseEvent) => {
  const canvas = boxCanvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
  const hit = [...drawnBoxes.value].reverse().find((box) => pointInPolygon(point, box.points))
  if (hit) emit('select-block', hit.id)
}

const cancelPdfRender = () => {
  if (!renderTask) return
  try {
    renderTask.cancel?.()
  } catch {
    // 渲染已完成或被取消，忽略即可。
  }
  renderTask = null
}

const destroyPdf = () => {
  cancelPdfRender()
  pdfLoadingTask?.destroy().catch(() => undefined)
  pdfLoadingTask = null
  pdfDocument.value = null
}

const renderPdfPage = async () => {
  const documentProxy = pdfDocument.value
  const canvas = pdfCanvasRef.value
  const wrapper = pdfWrapRef.value
  if (!documentProxy || !canvas || !wrapper || !documentProxy.numPages) return

  const generation = pdfGeneration
  const pageNo = Math.min(Math.max(currentPageNo.value, 1), documentProxy.numPages)
  const page = await documentProxy.getPage(pageNo)
  const baseViewport = page.getViewport({ scale: 1 })
  const availableWidth = wrapper.clientWidth || 640
  const scale = Math.min(2, Math.max(0.4, availableWidth / (baseViewport.width || availableWidth)))
  const viewport = page.getViewport({ scale })
  const ratio = window.devicePixelRatio || 1

  canvas.width = Math.round(viewport.width * ratio)
  canvas.height = Math.round(viewport.height * ratio)
  canvas.style.width = `${Math.round(viewport.width)}px`
  canvas.style.height = `${Math.round(viewport.height)}px`

  const context = canvas.getContext('2d')
  if (!context) {
    pdfError.value = '浏览器无法创建 PDF 画布，请检查浏览器设置'
    return
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, viewport.width, viewport.height)

  cancelPdfRender()
  try {
    const task = page.render({ canvas, viewport })
    renderTask = task
    await task.promise
    if (generation === pdfGeneration) pdfError.value = ''
  } catch (error) {
    if (
      generation === pdfGeneration &&
      !(error instanceof Error && error.name === 'RenderingCancelledException')
    ) {
      pdfError.value = 'PDF 页面渲染失败，请稍后重试或查看识别文本'
    }
  } finally {
    renderTask = null
  }
}

const loadPdfDocument = async () => {
  if (!hasPdfSource.value || !props.result.pdfSourceUrl) return
  destroyPdf()
  const generation = ++pdfGeneration
  pdfError.value = ''
  try {
    const pdfjs = await import('pdfjs-dist')
    pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl
    pdfjs.GlobalWorkerOptions.rendererSrc = pdfRendererUrl
    const loadingTask = pdfjs.getDocument({ url: props.result.pdfSourceUrl })
    pdfLoadingTask = loadingTask
    const documentProxy = await loadingTask.promise
    if (generation !== pdfGeneration) return
    pdfDocument.value = documentProxy as unknown as PdfDocumentLike
    await nextTick()
    await renderPdfPage()
  } catch {
    if (generation === pdfGeneration) {
      pdfError.value = 'PDF 详览加载失败，请检查源地址或查看识别文本'
    }
  }
}

const selectPage = (pageNo: number) => {
  if (pageNo < firstPageNo.value || pageNo > lastPageNo.value) return
  if (pageNo === currentPageNo.value) return
  currentPageNo.value = pageNo
  emit('update:activePageNo', pageNo)
  imageFailed.value = false
  imageLoaded.value = false
  drawnBoxes.value = []
}

watch(
  () => props.result,
  () => {
    currentPageNo.value = props.result.pages[0]?.pageNo ?? 1
    failedThumbs.value = []
    imageFailed.value = false
    imageLoaded.value = false
    drawnBoxes.value = []
  }
)

watch(
  [() => props.result, hasPdfSource],
  async () => {
    destroyPdf()
    if (isPdf.value && hasPdfSource.value) {
      await nextTick()
      void loadPdfDocument()
    }
  },
  { immediate: true }
)

watch(currentPageNo, async () => {
  await nextTick()
  if (previewAvailable.value) {
    const image = imageRef.value
    if (image?.complete && image.naturalWidth) onImageLoad()
    else drawBoxes()
  }
  if (pdfDocument.value) void renderPdfPage()
})

watch(
  () => props.activePageNo,
  (pageNo) => {
    if (pageNo && pageNo !== currentPageNo.value) selectPage(pageNo)
  }
)

watch(
  () => props.highlightBlockId,
  () => drawBoxes()
)

watch(previewAvailable, async (available) => {
  if (available) {
    await nextTick()
    observeStage()
    drawBoxes()
  } else {
    resizeObserver?.disconnect()
    drawnBoxes.value = []
  }
})

onBeforeUnmount(() => {
  pdfGeneration += 1
  resizeObserver?.disconnect()
  destroyPdf()
})
</script>

<style scoped>
.empty-result {
  padding: 40px 0;
}

.result-viewer {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-tabs,
.thumb-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.page-tab,
.thumb-item {
  padding: 6px 12px;
  color: var(--el-text-color-regular);
  cursor: pointer;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
}

.page-tab.is-active,
.thumb-item.is-active {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary);
}

.page-tab:focus-visible,
.thumb-item:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.tab-count {
  margin-left: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.preview-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.image-stage {
  position: relative;
  display: inline-block;
  align-self: flex-start;
  max-width: 100%;
  overflow: hidden;
}

.preview-image {
  display: block;
  max-width: 100%;
  max-height: 60vh;
  object-fit: contain;
}

.box-canvas {
  position: absolute;
  top: 0;
  left: 0;
  cursor: pointer;
}

.stage-fallback {
  position: absolute;
  display: flex;
  color: var(--el-text-color-primary);
  background: var(--el-mask-color-extra-light);
  inset: 0;
  align-items: center;
  justify-content: center;
}

.preview-placeholder {
  display: flex;
  min-height: 180px;
  padding: 24px;
  color: var(--el-text-color-secondary);
  text-align: center;
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.placeholder-icon {
  font-size: 36px;
}

.pdf-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.section-heading {
  font-weight: 600;
}

.thumb-item {
  width: 92px;
  min-height: 64px;
  padding: 4px;
  text-align: center;
}

.thumb-item img {
  display: block;
  width: 100%;
  height: 48px;
  object-fit: contain;
}

.pdf-canvas-wrap {
  max-width: 100%;
  padding: 8px;
  overflow: auto;
  background: var(--el-fill-color-lighter);
  border: 1px solid var(--el-border-color-lighter);
}

.pdf-canvas {
  display: block;
  max-width: none;
}

.pdf-error {
  color: var(--el-color-danger);
}

.pdf-nav {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;
}

@media (width <= 1023px) {
  .preview-image {
    max-height: 45vh;
  }
}
</style>
