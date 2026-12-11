<template>
  <div>
    <el-card shadow="never">
      <div class="flex items-center">
        <el-avatar :src="avatar" :size="64" class="mr-16px">
          <img src="@/assets/imgs/avatar.gif" alt="" />
        </el-avatar>
        <div>
          <div class="text-20px">{{ greeting }}，{{ username }}</div>
          <div class="mt-8px text-14px text-gray-500">欢迎使用通用财务，今天是 {{ today }}</div>
        </div>
      </div>
    </el-card>

    <el-row class="mt-8px" :gutter="8">
      <el-col v-for="group in groups" :key="group.title" :xl="8" :lg="8" :md="12" :sm="24" :xs="24" class="mb-8px">
        <el-card shadow="never" class="h-full">
          <template #header>
            <span class="font-bold">{{ group.title }}</span>
          </template>
          <el-row :gutter="8">
            <el-col v-for="item in group.items" :key="item.url" :span="12" class="mb-12px">
              <div
                class="home-entry flex cursor-pointer items-center rounded-4px p-10px"
                @click="router.push(item.url)"
              >
                <Icon :icon="item.icon" :size="22" class="mr-8px" :style="{ color: item.color }" />
                <span class="text-14px">{{ item.name }}</span>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

defineOptions({ name: 'Index' })

const router = useRouter()
const userStore = useUserStore()
const avatar = computed(() => userStore.getUser.avatar)
const username = computed(() => userStore.getUser.nickname)

const now = new Date()
const hour = now.getHours()
const greeting = hour < 6 ? '凌晨好' : hour < 12 ? '上午好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好'
const weeks = ['日', '一', '二', '三', '四', '五', '六']
const today = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${weeks[now.getDay()]}`

const groups = [
  {
    title: '凭证与账簿',
    items: [
      { name: '录凭证', url: '/fms/voucher/create', icon: 'ep:edit', color: '#1677ff' },
      { name: '查凭证', url: '/fms/voucher/list', icon: 'ep:document', color: '#1677ff' },
      { name: '总账', url: '/fms/ledger/general', icon: 'ep:notebook', color: '#13c2c2' },
      { name: '科目余额表', url: '/fms/ledger/subject-balance', icon: 'ep:list', color: '#13c2c2' },
      { name: '结账', url: '/fms/closing/period', icon: 'ep:finished', color: '#fa8c16' }
    ]
  },
  {
    title: '报表与业务',
    items: [
      { name: '资产负债表', url: '/fms/report/balance-sheet', icon: 'ep:data-analysis', color: '#722ed1' },
      { name: '利润表', url: '/fms/report/income-statement', icon: 'ep:trend-charts', color: '#722ed1' },
      { name: '工资核算', url: '/fms/salary/salary-sheet', icon: 'ep:money', color: '#eb2f96' },
      { name: '资产卡片', url: '/fms/asset/asset-card', icon: 'ep:office-building', color: '#52c41a' }
    ]
  },
  {
    title: '进销存',
    items: [
      { name: '采购入库', url: '/erp/purchase/in', icon: 'ep:download', color: '#2f54eb' },
      { name: '销售出库', url: '/erp/sale/out', icon: 'ep:upload', color: '#2f54eb' },
      { name: '产品库存', url: '/erp/stock/stock', icon: 'ep:box', color: '#faad14' }
    ]
  }
]
</script>
<style scoped>
.home-entry {
  background: var(--el-fill-color-light);
  transition: background 0.2s;
}
.home-entry:hover {
  background: var(--el-color-primary-light-9);
}
</style>
