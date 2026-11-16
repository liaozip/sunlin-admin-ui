<template>
  <div>
    <!-- 欢迎卡片 -->
    <el-card shadow="never">
      <el-row :gutter="16" justify="space-between">
        <el-col :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
          <div class="flex items-center">
            <el-avatar :src="avatar" :size="70" class="mr-16px">
              <img src="@/assets/imgs/avatar.png" alt="" />
            </el-avatar>
            <div>
              <div class="text-20px font-bold">{{ username }}，欢迎回来！</div>
              <div class="mt-10px text-14px text-gray-500">燊霖数智 · SunLin-DIT 企业级单体开发底座</div>
            </div>
          </div>
        </el-col>
        <el-col :xl="12" :lg="12" :md="12" :sm="24" :xs="24">
          <div class="h-70px flex items-center justify-end lt-sm:mt-10px">
            <div class="px-8px text-right">
              <div class="mb-8px text-14px text-gray-400">底座版本</div>
              <div class="text-16px font-bold">sunlin-v1.0.0</div>
            </div>
            <el-divider direction="vertical" />
            <div class="px-8px text-right">
              <div class="mb-8px text-14px text-gray-400">技术栈</div>
              <div class="text-14px">JDK 25 · Spring Boot 4.1.2</div>
            </div>
            <el-divider direction="vertical" border-style="dashed" />
            <div class="px-8px text-right">
              <div class="mb-8px text-14px text-gray-400">数据库</div>
              <div class="text-14px">PostgreSQL</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <el-row class="mt-8px" :gutter="8" justify="space-between">
      <el-col :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="mb-8px">
        <!-- 常用功能入口 -->
        <el-card shadow="never">
          <template #header>
            <div class="h-3 flex justify-between">
              <span>常用功能</span>
            </div>
          </template>
          <el-row :gutter="8" class="gap-y-8px">
            <el-col
              v-for="(item, index) in entries"
              :key="`entry-${index}`"
              :xl="6"
              :lg="8"
              :md="8"
              :sm="12"
              :xs="24"
              class="!flex"
            >
              <el-card shadow="hover" class="flex-1 cursor-pointer" @click="handleEntryClick(item.url)">
                <div class="flex items-center">
                  <Icon :icon="item.icon" :size="25" class="mr-8px flex-none" :style="{ color: item.color }" />
                  <span class="min-w-0 text-16px" :title="item.name">{{ item.name }}</span>
                </div>
                <div class="mt-12px break-all text-12px text-gray-400" :title="item.description">
                  {{ item.description }}
                </div>
              </el-card>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
      <el-col :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="mb-8px">
        <!-- 快捷入口 -->
        <el-card shadow="never">
          <template #header>
            <div class="h-3 flex justify-between">
              <span>快捷入口</span>
            </div>
          </template>
          <el-row>
            <el-col v-for="item in shortcut" :key="`shortcut-${item.name}`" :span="8" class="mb-16px">
              <div class="flex items-center">
                <Icon :icon="item.icon" class="mr-8px" :style="{ color: item.color }" />
                <el-link type="default" :underline="false" @click="handleEntryClick(item.url)">
                  {{ item.name }}
                </el-link>
              </div>
            </el-col>
          </el-row>
        </el-card>
        <!-- 系统信息 -->
        <el-card shadow="never" class="mt-8px">
          <template #header>
            <div class="h-3 flex justify-between">
              <span>系统信息</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="后端项目">sunlin-admin</el-descriptions-item>
            <el-descriptions-item label="前端项目">sunlin-admin-ui</el-descriptions-item>
            <el-descriptions-item label="基线锚点">baseline/1.0.0（上游 v2026.10）</el-descriptions-item>
            <el-descriptions-item label="治理规范">docs/governance/</el-descriptions-item>
            <el-descriptions-item label="存储层">PostgreSQL / RustFS（S3 兼容）</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<script lang="ts" setup>
import { reactive } from 'vue'
import { useUserStore } from '@/store/modules/user'
import { useRouter } from 'vue-router'

defineOptions({ name: 'Index' })

const router = useRouter()
const userStore = useUserStore()
const avatar = userStore.getUser.avatar
const username = userStore.getUser.nickname

interface Entry {
  name: string
  icon: string
  url: string
  color: string
  description?: string
}

// 常用功能入口（全部指向保留模块的系统内路由）
const entries = reactive<Entry[]>([
  {
    name: '用户管理',
    icon: 'ep:user',
    url: '/system/user',
    color: '#409EFF',
    description: '系统用户、归属部门与岗位管理'
  },
  {
    name: '角色管理',
    icon: 'ep:avatar',
    url: '/system/role',
    color: '#67C23A',
    description: 'RBAC 角色与菜单权限分配'
  },
  {
    name: '租户管理',
    icon: 'ep:office-building',
    url: '/system/tenant',
    color: '#E6A23C',
    description: 'SaaS 多租户与租户套餐'
  },
  {
    name: '代码生成',
    icon: 'ep:document-copy',
    url: '/infra/codegen',
    color: '#F56C6C',
    description: '前后端代码一键生成（含单表/主子表/树表）'
  },
  {
    name: '文件管理',
    icon: 'ep:folder-opened',
    url: '/infra/file',
    color: '#909399',
    description: '文件存储配置与文件列表（S3 兼容存储）'
  },
  {
    name: '工作流',
    icon: 'fa-solid:diagram-project',
    url: '/bpm/manager/model',
    color: '#7c3aed',
    description: 'Flowable 流程模型与流程定义'
  }
])

// 快捷入口
const shortcut = reactive<Entry[]>([
  { name: '个人中心', icon: 'ep:user-filled', url: '/profile', color: '#409EFF' },
  { name: '菜单管理', icon: 'ep:menu', url: '/system/menu', color: '#67C23A' },
  { name: '定时任务', icon: 'ep:timer', url: '/infra/job', color: '#E6A23C' },
  { name: '字典管理', icon: 'ep:collection', url: '/system/dict', color: '#F56C6C' },
  { name: '参数管理', icon: 'ep:setting', url: '/system/config', color: '#909399' },
  { name: '操作日志', icon: 'ep:tickets', url: '/system/operate-log', color: '#7c3aed' }
])

const handleEntryClick = (url: string) => {
  router.push(url)
}
</script>
