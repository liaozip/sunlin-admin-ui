<template>
  <ContentWrap title="识别文本">
    <div class="panel-head">
      <el-button :disabled="!pages.length" aria-label="复制全部识别文本" @click="emit('copy-all')">
        复制全部
      </el-button>
      <span class="panel-hint">文本可直接编辑，导出结果以当前编辑态为准</span>
    </div>

    <div v-if="!pages.length" class="empty-text">
      <el-empty description="暂无识别文本，请上传文件并调整参数后重试" />
    </div>

    <div v-else ref="scrollRef" class="text-scroll">
      <section
        v-for="page in pages"
        :key="`text-${page.pageNo}`"
        class="page-section"
        :class="{ 'is-current': page.pageNo === activePageNo }"
      >
        <button
          type="button"
          class="page-jump"
          :aria-label="`切换到第 ${page.pageNo} 页`"
          @click="emit('update:activePageNo', page.pageNo)"
        >
          第 {{ page.pageNo }} 页（{{ page.blocks.length }} 块）
        </button>

        <article
          v-for="(block, index) in page.blocks"
          :key="block.id"
          class="block-card"
          :class="{ 'is-highlighted': block.id === highlightBlockId }"
          :data-block-id="block.id"
          tabindex="0"
          :aria-label="`第 ${page.pageNo} 页第 ${index + 1} 块识别文本`"
          @mouseenter="emit('activate-block', block.id)"
          @focus="emit('activate-block', block.id)"
        >
          <div class="block-meta">
            <span>块 {{ index + 1 }}</span>
            <span v-if="block.confidenceText">置信度 {{ block.confidenceText }}</span>
            <span
              v-if="
                editedTexts[block.id] !== undefined && editedTexts[block.id] !== block.originalText
              "
            >
              已编辑
            </span>
          </div>
          <el-input
            type="textarea"
            :rows="2"
            :model-value="editedTexts[block.id] ?? block.text"
            :aria-label="`编辑第 ${page.pageNo} 页第 ${index + 1} 块文本`"
            @update:model-value="(value) => updateText(block.id, value)"
          />
          <el-button
            link
            type="primary"
            :aria-label="`复制第 ${page.pageNo} 页第 ${index + 1} 块文本`"
            @click="copyText(editedTexts[block.id] ?? block.text)"
          >
            复制
          </el-button>
        </article>
      </section>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { useClipboard } from '@vueuse/core'

import type { OcrPageView } from '@/api/ocr'
import type { OcrEditedTexts } from '../utils/exportResult'

defineOptions({ name: 'TextPanel' })

const props = defineProps<{
  pages: OcrPageView[]
  editedTexts: OcrEditedTexts
  highlightBlockId?: string
  activePageNo?: number
}>()

const emit = defineEmits<{
  'update:editedTexts': [value: OcrEditedTexts]
  'update:activePageNo': [pageNo: number]
  'activate-block': [id: string]
  'copy-all': []
}>()

const message = useMessage()
const scrollRef = ref<HTMLElement | null>(null)
const { copy, isSupported } = useClipboard({ legacy: true })

const updateText = (id: string, value: string | number) => {
  emit('update:editedTexts', { ...props.editedTexts, [id]: String(value ?? '') })
}

const copyText = async (text: string) => {
  if (!isSupported.value) {
    message.error('当前浏览器不支持剪贴板复制，请手动选择文本')
    return
  }
  await copy(text)
  message.success('已复制')
}

const focusBlock = (id: string) => {
  const cards = scrollRef.value?.querySelectorAll<HTMLElement>('[data-block-id]')
  const target = Array.from(cards ?? []).find((card) => card.dataset.blockId === id)
  if (!target) return
  target.scrollIntoView({ block: 'center', behavior: 'smooth' })
  target.querySelector('textarea')?.focus()
}

defineExpose({ focusBlock })
</script>

<style scoped>
.panel-head {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.panel-hint {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.empty-text {
  padding: 40px 0;
}

.text-scroll {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-height: 68vh;
  padding-right: 4px;
  overflow: auto;
}

.page-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  border: 1px solid transparent;
  border-radius: 6px;
}

.page-section.is-current {
  border-color: var(--el-color-primary-light-7);
}

.page-jump {
  padding: 4px 8px;
  color: var(--el-text-color-primary);
  cursor: pointer;
  background: var(--el-fill-color-light);
  border: 0;
  border-radius: 4px;
  align-self: flex-start;
}

.page-jump:focus-visible,
.block-card:focus-visible {
  outline: 2px solid var(--el-color-primary);
  outline-offset: 2px;
}

.block-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
}

.block-card.is-highlighted {
  background: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary);
}

.block-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
