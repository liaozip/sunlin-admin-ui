<template>
  <ContentWrap title="上传与识别参数">
    <el-form :inline="false" label-width="90px" aria-label="OCR 识别参数表单">
      <el-form-item label="识别文件">
        <el-upload
          ref="uploadRef"
          class="ocr-uploader"
          drag
          multiple
          :auto-upload="false"
          :show-file-list="false"
          :disabled="busy"
          :limit="MAX_FILE_COUNT"
          :accept="acceptTypes"
          :on-change="handleChange"
          :on-exceed="handleExceed"
        >
          <div class="upload-slot">
            <Icon icon="ep:upload-filled" class="upload-icon" />
            <div class="upload-title">将文件拖到此处，或点击选择</div>
            <div class="upload-desc">
              支持 PNG/JPG/BMP/WEBP/GIF、TIF/TIFF/SVG、PDF；可一次选择多个文件
            </div>
            <div class="upload-desc"
              >前端暂定限制：单个文件 {{ formatSize(MAX_FILE_SIZE) }}，最多
              {{ MAX_FILE_COUNT }} 个，总计 {{ formatSize(MAX_TOTAL_SIZE) }}（以后端契约为准）</div
            >
          </div>
        </el-upload>

        <ul v-if="fileItems.length" class="file-list" aria-label="待识别文件列表">
          <li
            v-for="item in fileItems"
            :key="item.uid"
            class="file-item"
            :class="{ 'is-invalid': Boolean(item.error) }"
          >
            <span class="file-name" :title="item.name">{{ item.name }}</span>
            <span class="file-size">{{ formatSize(item.size) }}</span>
            <span v-if="item.error" class="file-error">{{ item.error }}</span>
            <el-button
              link
              type="danger"
              :disabled="busy"
              :aria-label="`移除文件 ${item.name}`"
              @click="removeFile(item.uid)"
            >
              移除
            </el-button>
          </li>
        </ul>
      </el-form-item>

      <el-form-item label="识别语言">
        <el-select
          v-model="selectedLangs"
          multiple
          collapse-tags
          clearable
          :disabled="busy"
          placeholder="请选择识别语言"
          class="!w-full"
        >
          <el-option
            v-for="option in OCR_LANG_OPTIONS"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <div class="field-hint">默认请求顺序固定为 en,zh-Hans,zh-Hant，不随选择顺序漂移</div>
      </el-form-item>

      <el-form-item label="生成预览">
        <el-switch v-model="withPreview" :disabled="busy" aria-label="是否生成预览" />
        <span class="switch-hint">关闭后仅展示识别文本，不显示图片或 PDF 详览</span>
      </el-form-item>

      <el-form-item label="返回坐标">
        <el-switch v-model="withBox" :disabled="busy" aria-label="是否返回识别框坐标" />
        <span class="switch-hint">开启后在预览图上叠加四点识别框</span>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          :loading="busy"
          :disabled="!canSubmit"
          v-hasPermi="[OCR_PERMISSION]"
          @click="handleSubmit"
        >
          开始识别
        </el-button>
        <el-button v-if="busy" :loading="busy" @click="emit('cancel')">取消识别</el-button>
        <el-button :disabled="busy || !fileItems.length" @click="clearFiles">清空文件</el-button>
      </el-form-item>

      <el-form-item v-if="status === 'uploading' || status === 'recognizing'" label="进度">
        <div class="progress-wrap">
          <el-progress :percentage="progress" />
          <span>{{ status === 'uploading' ? '正在上传文件' : '正在识别，请稍候' }}</span>
        </div>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script lang="ts" setup>
import type { UploadFile, UploadInstance } from 'element-plus'

import { DEFAULT_LANGS, OCR_DEFAULTS, OCR_LANG_OPTIONS, OCR_PERMISSION } from '@/api/ocr'
import type { OcrLang, OcrRecognizeParams } from '@/api/ocr'
import type { OcrRecognizeStatus } from '../composables/useOcrRecognize'

defineOptions({ name: 'RecognizeUploader' })

const props = defineProps<{
  status: OcrRecognizeStatus
  progress: number
}>()

const emit = defineEmits<{
  submit: [payload: { files: File[]; params: OcrRecognizeParams }]
  cancel: []
}>()

const message = useMessage()

/**
 * O-7 待确认：以下为前端保守默认值，不代表已确认的业务上限；
 * 后端 #2 契约确认后只需调整此处的常量与提示文案。
 */
const MAX_FILE_COUNT = 10
const MAX_FILE_SIZE = 50 * 1024 * 1024
const MAX_TOTAL_SIZE = 200 * 1024 * 1024
const ACCEPT_EXTENSIONS = ['png', 'jpg', 'jpeg', 'bmp', 'webp', 'gif', 'tif', 'tiff', 'svg', 'pdf']
const acceptTypes = ACCEPT_EXTENSIONS.map((extension) => `.${extension}`).join(',')

interface FileItem {
  uid: number
  name: string
  size: number
  uploadFile: UploadFile
  file?: File
  error?: string
}

const uploadRef = ref<UploadInstance | null>(null)
const fileItems = ref<FileItem[]>([])
const selectedLangs = ref<OcrLang[]>([...DEFAULT_LANGS])
const withPreview = ref<boolean>(OCR_DEFAULTS.withPreview)
const withBox = ref<boolean>(OCR_DEFAULTS.withBox)
const busy = computed(() => props.status === 'uploading' || props.status === 'recognizing')

let uidSeed = 0

const formatSize = (size: number): string => {
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / 1024 / 1024).toFixed(1)} MB`
}

const currentTotalSize = () =>
  fileItems.value.reduce((total, item) => total + (item.file ? item.size : 0), 0)

const validateFile = (file: File): string | undefined => {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  if (!ACCEPT_EXTENSIONS.includes(extension)) {
    return `不支持 .${extension || '未知'} 格式`
  }
  if (file.size > MAX_FILE_SIZE) {
    return `单文件超过 ${formatSize(MAX_FILE_SIZE)}（前端暂定上限）`
  }
  if (currentTotalSize() + file.size > MAX_TOTAL_SIZE) {
    return `文件总大小超过 ${formatSize(MAX_TOTAL_SIZE)}（前端暂定上限）`
  }
  const validCount = fileItems.value.filter((item) => item.file).length
  if (validCount >= MAX_FILE_COUNT) {
    return `最多选择 ${MAX_FILE_COUNT} 个文件（前端暂定上限）`
  }
  return undefined
}

const handleChange = (uploadFile: UploadFile) => {
  const file = uploadFile.raw as File | undefined
  if (!file) return
  uidSeed += 1
  const error = validateFile(file)
  fileItems.value.push({
    uid: uploadFile.uid ?? uidSeed,
    name: file.name,
    size: file.size,
    uploadFile,
    ...(error ? { error } : { file })
  })
  if (error) message.warning(`${file.name}：${error}`)
}

const handleExceed = () => {
  message.warning(`最多选择 ${MAX_FILE_COUNT} 个文件（前端暂定上限）`)
}

const removeFile = (uid: number) => {
  const target = fileItems.value.find((item) => item.uid === uid)
  if (target) uploadRef.value?.handleRemove(target.uploadFile)
  fileItems.value = fileItems.value.filter((item) => item.uid !== uid)
}

const clearFiles = () => {
  uploadRef.value?.clearFiles()
  fileItems.value = []
}

const canSubmit = computed(
  () =>
    !busy.value &&
    fileItems.value.some((item) => Boolean(item.file)) &&
    selectedLangs.value.length > 0
)

const handleSubmit = () => {
  if (!canSubmit.value) {
    message.warning('请先选择至少一个合法文件与识别语言')
    return
  }
  const files = fileItems.value.filter((item) => item.file).map((item) => item.file as File)
  emit('submit', {
    files,
    params: {
      lang: [...selectedLangs.value],
      withPreview: withPreview.value,
      withBox: withBox.value
    }
  })
}
</script>

<style scoped>
.upload-slot {
  padding: 12px;
}

.upload-icon {
  font-size: 42px;
  color: var(--el-color-primary);
}

.upload-title {
  margin-top: 8px;
  font-size: 15px;
}

.upload-desc {
  margin-top: 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.file-list {
  width: 100%;
  padding: 0;
  margin: 12px 0 0;
  list-style: none;
}

.file-item {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  padding: 8px 10px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.file-item.is-invalid {
  background: var(--el-color-danger-light-9);
}

.file-name {
  flex: 1 1 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  color: var(--el-text-color-secondary);
}

.file-error {
  color: var(--el-color-danger);
}

.field-hint,
.switch-hint {
  margin-left: 8px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.progress-wrap {
  display: flex;
  gap: 12px;
  align-items: center;
  width: 100%;
}
</style>
