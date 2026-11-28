<template>
  <ContentWrap>
    <el-form :inline="true" @submit.prevent>
      <el-form-item label="所属月份">
        <el-date-picker v-model="period" type="month" value-format="YYYY-MM" :clearable="false" @change="loadSheet" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="loading" @click="loadSheet">
          <Icon icon="ep:refresh" class="mr-5px" /> 刷新
        </el-button>
        <el-button
          v-if="sheet && sheet.status < 2"
          v-hasPermi="['fms:salary:sheet:calculate']"
          type="success"
          :loading="calculating"
          @click="handleCalculate"
        >
          <Icon icon="ep:magic-stick" class="mr-5px" /> {{ sheet.id ? '重新核算' : '核算工资' }}
        </el-button>
        <el-button
          v-if="sheet?.id && sheet.status === 1"
          v-hasPermi="['fms:salary:sheet:generate']"
          type="warning"
          :loading="generating"
          @click="handleGenerateVoucher"
        >
          <Icon icon="ep:document-add" class="mr-5px" /> 生成工资凭证
        </el-button>
        <el-button
          v-if="sheet?.status === 2 && !sheet.payVoucherId"
          v-hasPermi="['fms:salary:sheet:generate']"
          @click="handleRevokeVoucher"
        >
          撤销工资凭证
        </el-button>
        <el-button
          v-if="sheet?.status === 2 && !sheet.payVoucherId"
          v-hasPermi="['fms:salary:sheet:pay']"
          type="primary"
          @click="openPayDialog"
        >
          <Icon icon="ep:money" class="mr-5px" /> 发放工资
        </el-button>
      </el-form-item>
    </el-form>

    <el-alert v-if="!items.length" type="warning" :closable="false" show-icon class="mb-12px">
      还没有工资项目：先去【工资项目设置】建几个应发项（基本工资、津贴）和扣款项，再来这里核算。
    </el-alert>
    <el-alert v-else-if="!employees.length" type="warning" :closable="false" show-icon class="mb-12px">
      还没有在职员工：先去【员工薪酬档案】建一个，再来这里核算。
    </el-alert>
    <template v-else-if="sheet">
      <el-descriptions :column="4" border class="mb-12px">
        <el-descriptions-item label="状态">
          <el-tag :type="statusTagType">{{ statusText }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="应发合计">{{ formatAmount(sheet.totalGross) }}</el-descriptions-item>
        <el-descriptions-item label="扣款合计">{{ formatAmount(sheet.totalDeduction) }}</el-descriptions-item>
        <el-descriptions-item label="实发合计">{{ formatAmount(sheet.totalNet) }}</el-descriptions-item>
        <el-descriptions-item v-if="sheet.voucherNo" label="计提凭证">{{ sheet.voucherNo }}</el-descriptions-item>
        <el-descriptions-item v-if="sheet.payVoucherNo" label="发放凭证">{{ sheet.payVoucherNo }}</el-descriptions-item>
      </el-descriptions>
    </template>
  </ContentWrap>

  <ContentWrap v-if="items.length && employees.length">
    <el-table v-loading="loading" :data="rows" border show-summary :summary-method="summaryMethod">
      <el-table-column label="员工" width="110" fixed>
        <template #default="{ row }">{{ row.employeeName }}</template>
      </el-table-column>
      <el-table-column v-for="item in manualGrossItems" :key="item.id" :label="item.name" width="110" align="right">
        <template #default="{ row }">
          <el-input-number
            v-if="editable"
            v-model="row.values[item.id!]"
            :min="0"
            :precision="2"
            :controls="false"
            size="small"
            class="!w-full"
          />
          <span v-else>{{ formatAmount(findAmount(row, item.id!)) }}</span>
        </template>
      </el-table-column>
      <el-table-column v-for="item in manualDeductionItems" :key="item.id" :label="item.name" width="110" align="right">
        <template #default="{ row }">
          <el-input-number
            v-if="editable"
            v-model="row.values[item.id!]"
            :min="0"
            :precision="2"
            :controls="false"
            size="small"
            class="!w-full"
          />
          <span v-else>{{ formatAmount(findAmount(row, item.id!)) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="应发合计" width="100" align="right">
        <template #default="{ row }">{{ formatAmount(row.sheetItem?.grossSalary) }}</template>
      </el-table-column>
      <el-table-column label="社保个人" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.sheetItem?.socialPersonal) }}</template>
      </el-table-column>
      <el-table-column label="公积金个人" width="95" align="right">
        <template #default="{ row }">{{ formatAmount(row.sheetItem?.fundPersonal) }}</template>
      </el-table-column>
      <el-table-column label="个税" width="90" align="right">
        <template #default="{ row }">
          <el-tooltip
            v-if="row.sheetItem"
            :content="`累计收入 ${formatAmount(row.sheetItem.cumulativeIncome)}，累计应纳税所得额 ${formatAmount(row.sheetItem.cumulativeTaxableIncome)}，累计已预缴 ${formatAmount(row.sheetItem.cumulativeTaxPaid)}`"
            placement="top"
          >
            <span>{{ formatAmount(row.sheetItem?.taxAmount) }}</span>
          </el-tooltip>
        </template>
      </el-table-column>
      <el-table-column label="扣款合计" width="100" align="right">
        <template #default="{ row }">{{ formatAmount(row.sheetItem?.deductionTotal) }}</template>
      </el-table-column>
      <el-table-column label="实发" width="100" align="right" fixed="right">
        <template #default="{ row }">
          <b>{{ formatAmount(row.sheetItem?.netSalary) }}</b>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <el-dialog v-model="payVisible" title="发放工资" width="460px" append-to-body>
    <el-form label-width="120px">
      <el-form-item label="发放月份">{{ period }}</el-form-item>
      <el-form-item label="实发合计">{{ formatAmount(sheet?.totalNet) }}</el-form-item>
      <el-form-item label="付款科目">
        <FmsSubjectSelect v-model="paySubjectId" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="payVisible = false">取消</el-button>
      <el-button type="primary" :loading="paying" @click="handlePay">确定</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs'
import { FmsSalaryApi } from '@/api/fms/salary'
import type { FmsSalaryItemVO, FmsSalaryEmployeeVO, FmsSalarySheetVO, FmsSalarySheetItemVO } from '@/api/fms/salary'
import { useFmsStore } from '@/views/fms/store/fms'
import { formatAmount } from '@/views/fms/utils/format'
import FmsSubjectSelect from '@/views/fms/config/subject/components/FmsSubjectSelect.vue'

defineOptions({ name: 'FmsSalarySheet' })

const message = useMessage()
const fmsStore = useFmsStore()
const accountSetId = computed(() => fmsStore.getAccountSetId)

const period = ref(dayjs().format('YYYY-MM'))
const loading = ref(false)
const calculating = ref(false)
const generating = ref(false)

const items = ref<FmsSalaryItemVO[]>([])
const employees = ref<FmsSalaryEmployeeVO[]>([])
const sheet = ref<FmsSalarySheetVO>()

const manualGrossItems = computed(() => items.value.filter((i) => i.category === 1 && i.calcType !== 2))
const manualDeductionItems = computed(() => items.value.filter((i) => i.category === 2 && i.calcType !== 2))

interface Row {
  employeeId: number
  employeeName?: string
  values: Record<number, number>
  sheetItem?: FmsSalarySheetItemVO
}
const rows = ref<Row[]>([])

const editable = computed(() => !sheet.value?.id || sheet.value.status < 2)

function findAmount(row: Row, itemId: number) {
  return row.sheetItem?.itemValues.find((v) => v.itemId === itemId)?.amount ?? 0
}

function buildRows() {
  const sheetItemMap = new Map((sheet.value?.employeeItems || []).map((si) => [si.employeeId, si]))
  rows.value = employees.value.map((e) => {
    const sheetItem = sheetItemMap.get(e.id!)
    const values: Record<number, number> = {}
    for (const item of [...manualGrossItems.value, ...manualDeductionItems.value]) {
      const existing = sheetItem?.itemValues.find((v) => v.itemId === item.id)
      values[item.id!] = existing?.amount ?? (item.code === 'BASE' ? e.baseSalary || 0 : 0)
    }
    return { employeeId: e.id!, employeeName: e.employeeName, values, sheetItem }
  })
}

async function loadSheet() {
  if (!accountSetId.value) return
  loading.value = true
  try {
    items.value = await FmsSalaryApi.getItemList(accountSetId.value)
    employees.value = await FmsSalaryApi.getEmployeeList(accountSetId.value, 0)
    sheet.value = await FmsSalaryApi.getSheet(accountSetId.value, period.value)
    buildRows()
  } finally {
    loading.value = false
  }
}

async function handleCalculate() {
  calculating.value = true
  try {
    await FmsSalaryApi.calcSheet({
      accountSetId: accountSetId.value!,
      period: period.value,
      employeeItems: rows.value.map((r) => ({
        employeeId: r.employeeId,
        items: Object.entries(r.values).map(([itemId, amount]) => ({ itemId: Number(itemId), amount }))
      }))
    })
    message.success('核算成功')
    await loadSheet()
  } finally {
    calculating.value = false
  }
}

async function handleGenerateVoucher() {
  generating.value = true
  try {
    await FmsSalaryApi.generateVoucher(accountSetId.value!, period.value)
    message.success('已生成工资凭证')
    await loadSheet()
  } finally {
    generating.value = false
  }
}

async function handleRevokeVoucher() {
  await message.confirm('撤销后可以重新核算，确定撤销吗？')
  await FmsSalaryApi.revokeVoucher(accountSetId.value!, period.value)
  message.success('已撤销')
  await loadSheet()
}

const payVisible = ref(false)
const paying = ref(false)
const paySubjectId = ref<number>()
function openPayDialog() {
  paySubjectId.value = undefined
  payVisible.value = true
}
async function handlePay() {
  if (!paySubjectId.value) {
    message.warning('请选择付款科目')
    return
  }
  paying.value = true
  try {
    await FmsSalaryApi.payVoucher({
      accountSetId: accountSetId.value!,
      period: period.value,
      paySubjectId: paySubjectId.value
    })
    message.success('已生成发放工资凭证')
    payVisible.value = false
    await loadSheet()
  } finally {
    paying.value = false
  }
}

const statusText = computed(() => {
  switch (sheet.value?.status) {
    case 2:
      return sheet.value.payVoucherId ? '已发放' : '已生成凭证'
    case 1:
      return '已核算'
    default:
      return '草稿'
  }
})
const statusTagType = computed(() => {
  switch (sheet.value?.status) {
    case 2:
      return sheet.value.payVoucherId ? 'success' : 'warning'
    case 1:
      return 'primary'
    default:
      return 'info'
  }
})

function summaryMethod({ columns }: { columns: any[] }) {
  // 只在第一列显示“合计”字样，其余列的数字合计已经体现在页面顶部的应发/扣款/实发合计里，不重复计算
  return columns.map((_col, index) => (index === 0 ? '合计' : ''))
}

watch(accountSetId, loadSheet)
onMounted(loadSheet)
</script>
