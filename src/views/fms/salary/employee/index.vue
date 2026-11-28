<template>
  <ContentWrap>
    <el-form :inline="true" @submit.prevent>
      <el-form-item label="状态">
        <el-select v-model="query.status" class="!w-120px" clearable placeholder="全部" @change="loadList">
          <el-option label="在职" :value="0" />
          <el-option label="离职" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button v-hasPermi="['fms:salary:employee:save']" type="success" @click="openForm()">
          <Icon icon="ep:plus" class="mr-5px" /> 新增员工
        </el-button>
      </el-form-item>
    </el-form>
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="员工身份复用辅助核算里的“职员”类别，没有的话先去【辅助核算】建一个职员项目，再来这里建薪酬档案。"
      class="mb-12px"
    />
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border>
      <el-table-column label="员工编码" prop="employeeCode" width="110" />
      <el-table-column label="姓名" prop="employeeName" width="110" />
      <el-table-column label="基本工资" width="110" align="right">
        <template #default="{ row }">{{ formatAmount(row.baseSalary) }}</template>
      </el-table-column>
      <el-table-column label="社保个人/单位比例" width="150" align="center">
        <template #default="{ row }">{{ row.socialPersonalRate }}% / {{ row.socialCompanyRate }}%</template>
      </el-table-column>
      <el-table-column label="公积金个人/单位比例" width="160" align="center">
        <template #default="{ row }">{{ row.fundPersonalRate }}% / {{ row.fundCompanyRate }}%</template>
      </el-table-column>
      <el-table-column label="入职日期" width="105">
        <template #default="{ row }">{{ dateText(row.entryDate) }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 0 ? 'success' : 'info'">{{ row.status === 0 ? '在职' : '离职' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="['fms:salary:employee:save']" link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button v-hasPermi="['fms:salary:employee:delete']" link type="danger" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <el-dialog v-model="formVisible" :title="form.id ? '编辑员工薪酬档案' : '新增员工薪酬档案'" width="640px" append-to-body>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="140px">
      <el-form-item label="员工（职员）" prop="auxiliaryItemId">
        <el-select v-model="form.auxiliaryItemId" class="!w-full" filterable :disabled="!!form.id">
          <el-option v-for="e in auxiliaryItems" :key="e.id" :label="`${e.code} ${e.name}`" :value="e.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="基本工资">
            <el-input-number v-model="form.baseSalary" :min="0" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="入职日期">
            <el-date-picker v-model="form.entryDate" type="date" value-format="YYYY-MM-DD" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="社保缴费基数">
            <el-input-number
              v-model="form.socialBase"
              :min="0"
              :precision="2"
              :controls="false"
              class="!w-full"
              placeholder="不填取基本工资"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="公积金缴费基数">
            <el-input-number
              v-model="form.fundBase"
              :min="0"
              :precision="2"
              :controls="false"
              class="!w-full"
              placeholder="不填取基本工资"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="社保个人比例(%)" prop="socialPersonalRate">
            <el-input-number v-model="form.socialPersonalRate" :min="0" :max="100" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="社保单位比例(%)" prop="socialCompanyRate">
            <el-input-number v-model="form.socialCompanyRate" :min="0" :max="100" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="公积金个人比例(%)" prop="fundPersonalRate">
            <el-input-number v-model="form.fundPersonalRate" :min="0" :max="100" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="公积金单位比例(%)" prop="fundCompanyRate">
            <el-input-number v-model="form.fundCompanyRate" :min="0" :max="100" :precision="2" :controls="false" class="!w-full" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="离职日期">
            <el-date-picker
              v-model="form.leaveDate"
              type="date"
              value-format="YYYY-MM-DD"
              class="!w-full"
              placeholder="填了表示离职"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" maxlength="255" />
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
import type { FmsSalaryEmployeeVO } from '@/api/fms/salary'
import { FmsAuxiliaryItemApi } from '@/api/fms/config/auxiliary/item'
import { useFmsStore } from '@/views/fms/store/fms'
import { formatAmount } from '@/views/fms/utils/format'
import type { FormInstance, FormRules } from 'element-plus'
import dayjs from 'dayjs'

defineOptions({ name: 'FmsSalaryEmployee' })

const message = useMessage()
const fmsStore = useFmsStore()
const accountSetId = computed(() => fmsStore.getAccountSetId)

function dateText(value?: string) {
  return value ? dayjs(value).format('YYYY-MM-DD') : '-'
}

const loading = ref(false)
const saving = ref(false)
const list = ref<FmsSalaryEmployeeVO[]>([])
const query = reactive<{ status?: number }>({})
// 职员类辅助核算类别固定编号 3（FmsAuxiliaryTypeEnum.EMPLOYEE）
const EMPLOYEE_AUX_TYPE_ID = 3
const auxiliaryItems = ref<{ id: number; code: string; name: string }[]>([])

async function loadAuxiliaryItems() {
  if (!accountSetId.value) return
  auxiliaryItems.value = await FmsAuxiliaryItemApi.getSimpleList(accountSetId.value, EMPLOYEE_AUX_TYPE_ID)
}

async function loadList() {
  if (!accountSetId.value) return
  loading.value = true
  try {
    list.value = await FmsSalaryApi.getEmployeeList(accountSetId.value, query.status)
  } finally {
    loading.value = false
  }
}

const formVisible = ref(false)
const formRef = ref<FormInstance>()
const form = ref<FmsSalaryEmployeeVO>({ auxiliaryItemId: 0 })
const rules: FormRules = {
  auxiliaryItemId: [{ required: true, message: '请选择员工', trigger: 'change' }]
}

function openForm(row?: FmsSalaryEmployeeVO) {
  form.value = row ? { ...row } : { auxiliaryItemId: 0 }
  formVisible.value = true
}

async function submitForm() {
  if (!(await formRef.value?.validate().catch(() => false))) return
  saving.value = true
  try {
    await FmsSalaryApi.saveEmployee({ ...form.value, accountSetId: accountSetId.value! })
    message.success('保存成功')
    formVisible.value = false
    await loadList()
  } finally {
    saving.value = false
  }
}

async function handleDelete(row: FmsSalaryEmployeeVO) {
  await message.delConfirm()
  await FmsSalaryApi.deleteEmployee(accountSetId.value!, row.id!)
  message.success('已删除')
  await loadList()
}

// 专项附加扣除在独立菜单【个税专项附加扣除】里管理，按员工筛选即可，这里不重复入口

watch(accountSetId, async () => {
  await loadAuxiliaryItems()
  await loadList()
})
onMounted(async () => {
  await loadAuxiliaryItems()
  await loadList()
})
</script>
