<template>
  <ContentWrap title="识别历史">
    <el-alert
      v-if="!canOpen"
      type="warning"
      :closable="false"
      show-icon
      title="当前账号没有 OCR 识别权限，无法查看识别历史"
    />

    <template v-else>
      <div class="history-head">
        <el-button :loading="loading" aria-label="刷新识别历史" @click="getList">刷新</el-button>
      </div>

      <el-alert
        v-if="loadError"
        class="history-error"
        type="error"
        :closable="false"
        show-icon
        :title="loadError"
        role="alert"
      >
        <el-button link type="primary" @click="getList">重试</el-button>
      </el-alert>

      <div class="table-wrap">
        <el-table
          v-loading="loading"
          :data="list"
          empty-text="暂无识别历史"
          class="history-table"
          @row-dblclick="openRow"
        >
          <el-table-column prop="fileName" label="文件名" min-width="180" show-overflow-tooltip />
          <el-table-column
            prop="createTime"
            label="识别时间"
            min-width="160"
            show-overflow-tooltip
          />
          <el-table-column prop="pageCount" label="页数" width="80" align="center" />
          <el-table-column prop="durationText" label="耗时" width="100" align="center" />
          <el-table-column prop="statusText" label="状态" width="100" align="center" />
          <el-table-column prop="lang" label="识别语言" min-width="160" show-overflow-tooltip />
          <el-table-column label="操作" width="110" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                link
                type="primary"
                :loading="openingId === row.id"
                v-hasPermi="[OCR_PERMISSION]"
                :aria-label="`打开 ${row.fileName} 的识别结果`"
                @click="openRow(row)"
              >
                查看结果
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <Pagination
        :total="total"
        v-model:page="query.pageNo"
        v-model:limit="query.pageSize"
        @pagination="getList"
      />
    </template>
  </ContentWrap>
</template>

<script lang="ts" setup>
import {
  getOcrHistoryPage,
  getOcrRecognizeDetail,
  OCR_PERMISSION,
  resultFromHistoryRow
} from '@/api/ocr'
import type { OcrHistoryItemView, OcrHistoryQuery, OcrResultView } from '@/api/ocr'
import { hasPermission } from '@/directives/permission/hasPermi'

defineOptions({ name: 'OcrHistory' })

const emit = defineEmits<{
  open: [result: OcrResultView]
}>()

const message = useMessage()
const canOpen = computed(() => hasPermission([OCR_PERMISSION]))
const loading = ref(false)
const loadError = ref('')
const openingId = ref('')
const list = ref<OcrHistoryItemView[]>([])
const total = ref(0)
const query = reactive<OcrHistoryQuery>({ pageNo: 1, pageSize: 10 })

const getList = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const page = await getOcrHistoryPage({ ...query })
    list.value = page.list
    total.value = page.total
  } catch (error) {
    list.value = []
    total.value = 0
    loadError.value = error instanceof Error ? error.message : '识别历史加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

const openRow = async (row: OcrHistoryItemView) => {
  if (openingId.value) return
  const nestedResult = resultFromHistoryRow(row)
  if (nestedResult) {
    emit('open', nestedResult)
    return
  }
  openingId.value = row.id
  try {
    emit('open', await getOcrRecognizeDetail(row.id))
  } catch (error) {
    message.error(error instanceof Error ? error.message : '历史结果加载失败，请稍后重试')
  } finally {
    openingId.value = ''
  }
}

onMounted(() => {
  if (canOpen.value) void getList()
})
</script>

<style scoped>
.history-head {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
}

.history-error {
  margin-bottom: 8px;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
}

.history-table {
  min-width: 900px;
}
</style>
