<template>
  <div class="ocr-recognize-page">
    <div class="sr-only" aria-live="polite">{{ statusAriaText }}</div>

    <el-alert
      v-if="!canRecognize"
      type="warning"
      :closable="false"
      show-icon
      title="当前账号没有 OCR 识别权限，无法进入识别页面"
    />

    <template v-else>
      <RecognizeUploader
        :status="status"
        :progress="progress"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />

      <el-alert
        v-if="error"
        class="page-error"
        type="error"
        :closable="false"
        show-icon
        :title="error"
        role="alert"
      >
        <span>请修改文件或参数后重试；已选文件与参数会保留。</span>
      </el-alert>

      <ContentWrap v-if="!result" title="识别结果">
        <el-empty description="尚无识别结果，请先上传文件并开始识别" />
      </ContentWrap>

      <template v-else>
        <ContentWrap title="识别结果">
          <div class="result-summary">
            <span>任务：{{ result.taskId }}</span>
            <span v-if="result.fileName">文件：{{ result.fileName }}</span>
            <span>页数：{{ result.pageCount }}</span>
            <span>耗时：{{ result.durationText ?? '未提供' }}</span>
            <span>类型：{{ sourceKindLabel }}</span>
            <span>预览：{{ result.withPreview ? '已开启' : '已关闭' }}</span>
            <span>坐标框：{{ result.withBox ? '已开启' : '已关闭' }}</span>
          </div>
          <div class="export-bar">
            <el-button
              type="primary"
              plain
              :disabled="!canExport"
              v-hasPermi="[OCR_PERMISSION]"
              @click="handleExport('txt')"
            >
              导出 TXT
            </el-button>
            <el-button
              type="primary"
              plain
              :disabled="!canExport"
              v-hasPermi="[OCR_PERMISSION]"
              @click="handleExport('json')"
            >
              导出 JSON
            </el-button>
          </div>
        </ContentWrap>

        <div class="result-grid">
          <ResultViewer
            :result="result"
            :active-page-no="activePageNo"
            :highlight-block-id="activeBlockId"
            @select-block="handleCanvasSelect"
            @update:active-page-no="activePageNo = $event"
          />
          <TextPanel
            ref="textPanelRef"
            :pages="result.pages"
            v-model:edited-texts="editedTexts"
            v-model:active-page-no="activePageNo"
            :highlight-block-id="activeBlockId"
            @activate-block="activeBlockId = $event"
            @copy-all="copyAll"
          />
        </div>
      </template>

      <OcrHistory @open="handleHistoryOpen" />
    </template>
  </div>
</template>

<script lang="ts" setup>
import { useClipboard } from '@vueuse/core'
import { useRouter } from 'vue-router'

import { OCR_PERMISSION } from '@/api/ocr'
import type { OcrRecognizeParams, OcrResultView } from '@/api/ocr'
import { hasPermission } from '@/directives/permission/hasPermi'
import { useOcrRecognize } from './composables/useOcrRecognize'
import RecognizeUploader from './components/RecognizeUploader.vue'
import ResultViewer from './components/ResultViewer.vue'
import TextPanel from './components/TextPanel.vue'
import OcrHistory from './components/OcrHistory.vue'
import {
  createEditedTextMap,
  exportOcrJson,
  exportOcrTxt,
  type OcrEditedTexts
} from './utils/exportResult'

defineOptions({ name: 'OcrRecognize' })

const router = useRouter()
const message = useMessage()
const { copy, isSupported } = useClipboard({ legacy: true })
const { status, progress, error, result, submit, cancel, loadResult } = useOcrRecognize()

const canRecognize = ref(false)
const editedTexts = ref<OcrEditedTexts>({})
const activeBlockId = ref('')
const activePageNo = ref(1)
const textPanelRef = ref<InstanceType<typeof TextPanel> | null>(null)

const canExport = computed(() => Boolean(result.value && result.value.pages.length))

const sourceKindLabel = computed(() => {
  const labels: Record<string, string> = {
    image: '图片',
    pdf: 'PDF/多页',
    converted: '转换预览',
    unknown: '未识别类型'
  }
  return labels[result.value?.sourceKind ?? 'unknown'] ?? '未识别类型'
})

const statusAriaText = computed(() => {
  if (status.value === 'uploading') return `正在上传文件，进度 ${progress.value}%`
  if (status.value === 'recognizing') return '文件已上传，正在识别，请稍候'
  if (status.value === 'success') return '识别完成，可查看并编辑结果'
  if (status.value === 'error') return `识别失败：${error.value}`
  return ''
})

watch(result, (next) => {
  editedTexts.value = next ? createEditedTextMap(next) : {}
  activeBlockId.value = ''
  activePageNo.value = next?.pages[0]?.pageNo ?? 1
})

const handleSubmit = async (payload: { files: File[]; params: OcrRecognizeParams }) => {
  await submit(payload.files, payload.params)
}

const handleCancel = () => {
  cancel()
  message.info('已取消本次识别')
}

const handleCanvasSelect = (id: string) => {
  activeBlockId.value = id
  textPanelRef.value?.focusBlock(id)
}

const copyAll = async () => {
  if (!result.value) return
  if (!isSupported.value) {
    message.error('当前浏览器不支持剪贴板复制，请手动选择文本')
    return
  }
  const content = result.value.pages
    .map((page) => {
      const texts = page.blocks.map((block) => editedTexts.value[block.id] ?? block.text)
      return [`第 ${page.pageNo} 页`, ...texts].join('\n')
    })
    .join('\n\n')
  await copy(content)
  message.success('已复制全部识别文本')
}

const handleExport = (format: 'txt' | 'json') => {
  if (!result.value || !canExport.value) {
    message.warning('暂无可导出的识别结果')
    return
  }
  try {
    if (format === 'txt') exportOcrTxt(result.value, editedTexts.value)
    else exportOcrJson(result.value, editedTexts.value)
    message.success(`已生成 ${format.toUpperCase()} 导出文件`)
  } catch {
    message.error('导出失败，请检查浏览器下载设置后重试')
  }
}

const handleHistoryOpen = (next: OcrResultView) => {
  loadResult(next)
  message.success('已载入历史识别结果')
}

onMounted(() => {
  canRecognize.value = hasPermission([OCR_PERMISSION])
  if (!canRecognize.value) {
    message.warning('当前账号没有 OCR 识别权限')
    void router.replace('/')
  }
})
</script>

<style scoped>
.ocr-recognize-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.page-error {
  margin-bottom: 0;
}

.result-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  margin-bottom: 12px;
  color: var(--el-text-color-regular);
}

.export-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.result-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(360px, 1fr);
  gap: 16px;
  align-items: start;
  min-width: 0;
}

.result-grid > * {
  min-width: 0;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}

@media (width <= 1439px) {
  .result-grid {
    grid-template-columns: minmax(0, 1fr) minmax(320px, 1fr);
  }
}

@media (width <= 1023px) {
  .result-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
