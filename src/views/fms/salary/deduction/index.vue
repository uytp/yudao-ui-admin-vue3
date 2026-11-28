<template>
  <ContentWrap>
    <el-form :inline="true" @submit.prevent>
      <el-form-item label="员工">
        <el-select v-model="query.employeeId" class="!w-180px" clearable filterable placeholder="全部" @change="loadList">
          <el-option v-for="e in employees" :key="e.id" :label="e.employeeName" :value="e.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button v-hasPermi="['fms:salary:deduction:save']" type="success" @click="openForm()">
          <Icon icon="ep:plus" class="mr-5px" /> 新增一段
        </el-button>
      </el-form-item>
    </el-form>
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="子女教育、继续教育、住房贷款利息、住房租金、赡养老人、婴幼儿照护等专项附加扣除，按员工和生效区间配置，核算工资时按累计预扣法自动计入。"
      class="mb-12px"
    />
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border>
      <el-table-column label="员工" prop="employeeName" width="110" />
      <el-table-column label="生效月份" width="170">
        <template #default="{ row }">{{ row.startPeriod }} ~ {{ row.endPeriod || '长期' }}</template>
      </el-table-column>
      <el-table-column label="子女教育" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.childEducation) }}</template>
      </el-table-column>
      <el-table-column label="继续教育" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.continueEducation) }}</template>
      </el-table-column>
      <el-table-column label="房贷利息" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.housingLoan) }}</template>
      </el-table-column>
      <el-table-column label="住房租金" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.housingRent) }}</template>
      </el-table-column>
      <el-table-column label="赡养老人" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.elderCare) }}</template>
      </el-table-column>
      <el-table-column label="婴幼儿照护" width="95" align="right">
        <template #default="{ row }">{{ formatAmount(row.infantCare) }}</template>
      </el-table-column>
      <el-table-column label="其他" width="90" align="right">
        <template #default="{ row }">{{ formatAmount(row.otherDeduction) }}</template>
      </el-table-column>
      <el-table-column label="每月合计" width="95" align="right">
        <template #default="{ row }"><b>{{ formatAmount(row.monthlyTotal) }}</b></template>
      </el-table-column>
      <el-table-column label="操作" width="120" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="['fms:salary:deduction:save']" link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button v-hasPermi="['fms:salary:deduction:save']" link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <el-dialog v-model="formVisible" title="专项附加扣除" width="560px" append-to-body>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="130px">
      <el-form-item label="员工" prop="employeeId">
        <el-select v-model="form.employeeId" class="!w-full" filterable :disabled="!!form.id">
          <el-option v-for="e in employees" :key="e.id" :label="e.employeeName" :value="e.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="8">
        <el-col :span="12">
          <el-form-item label="生效起始月" prop="startPeriod">
            <el-date-picker v-model="form.startPeriod" type="month" value-format="YYYY-MM" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="生效结束月">
            <el-date-picker
              v-model="form.endPeriod"
              type="month"
              value-format="YYYY-MM"
              class="!w-full"
              placeholder="不填一直有效"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="子女教育(元/月)">
        <el-input-number v-model="form.childEducation" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
      <el-form-item label="继续教育(元/月)">
        <el-input-number v-model="form.continueEducation" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
      <el-form-item label="住房贷款利息(元/月)">
        <el-input-number v-model="form.housingLoan" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
      <el-form-item label="住房租金(元/月)">
        <el-input-number v-model="form.housingRent" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
      <el-form-item label="赡养老人(元/月)">
        <el-input-number v-model="form.elderCare" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
      <el-form-item label="婴幼儿照护(元/月)">
        <el-input-number v-model="form.infantCare" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
      <el-form-item label="其他扣除(元/月)">
        <el-input-number v-model="form.otherDeduction" :min="0" :precision="2" :controls="false" class="!w-full" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="formVisible = false">取消</el-button>
      <el-button type="primary" :loading="saving" @click="submitForm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { FmsSalaryApi } from '@/api/fms/salary'
import type { FmsSalaryTaxDeductionVO, FmsSalaryEmployeeVO } from '@/api/fms/salary'
import { useFmsStore } from '@/views/fms/store/fms'
import { formatAmount } from '@/views/fms/utils/format'
import type { FormInstance, FormRules } from 'element-plus'

defineOptions({ name: 'FmsSalaryDeduction' })

const message = useMessage()
const fmsStore = useFmsStore()
const accountSetId = computed(() => fmsStore.getAccountSetId)

const loading = ref(false)
const saving = ref(false)
const list = ref<FmsSalaryTaxDeductionVO[]>([])
const employees = ref<FmsSalaryEmployeeVO[]>([])
const query = reactive<{ employeeId?: number }>({})

async function loadEmployees() {
  if (!accountSetId.value) return
  employees.value = await FmsSalaryApi.getEmployeeList(accountSetId.value)
}

async function loadList() {
  if (!accountSetId.value) return
  loading.value = true
  try {
    list.value = await FmsSalaryApi.getDeductionList(accountSetId.value, query.employeeId)
  } finally {
    loading.value = false
  }
}

const formVisible = ref(false)
const formRef = ref<FormInstance>()
const form = ref<FmsSalaryTaxDeductionVO>({ employeeId: 0, startPeriod: '' })
const rules: FormRules = {
  employeeId: [{ required: true, message: '请选择员工', trigger: 'change' }],
  startPeriod: [{ required: true, message: '生效起始月不能为空', trigger: 'change' }]
}

function openForm(row?: FmsSalaryTaxDeductionVO) {
  form.value = row ? { ...row } : { employeeId: query.employeeId || 0, startPeriod: '' }
  formVisible.value = true
}

async function submitForm() {
  if (!(await formRef.value?.validate().catch(() => false))) return
  saving.value = true
  try {
    await FmsSalaryApi.saveDeduction({ ...form.value, accountSetId: accountSetId.value! })
    message.success('保存成功')
    formVisible.value = false
    await loadList()
  } finally {
    saving.value = false
  }
}

async function handleDelete(row: FmsSalaryTaxDeductionVO) {
  await message.delConfirm()
  await FmsSalaryApi.deleteDeduction(accountSetId.value!, row.id!)
  message.success('已删除')
  await loadList()
}

watch(accountSetId, async () => {
  await loadEmployees()
  await loadList()
})
onMounted(async () => {
  await loadEmployees()
  await loadList()
})
</script>
