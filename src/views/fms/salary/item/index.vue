<template>
  <ContentWrap>
    <el-form :inline="true" @submit.prevent>
      <el-form-item>
        <el-button v-hasPermi="['fms:salary:item:save']" type="success" @click="openForm()">
          <Icon icon="ep:plus" class="mr-5px" /> 新增工资项目
        </el-button>
      </el-form-item>
    </el-form>
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="应发项是加到工资里的（基本工资、津贴等），扣款项是从工资里扣的（五险一金个人部分、个税会自动算，不用建；其他扣款自己建）。每项都要挂一个会计科目，生成凭证时按科目归集。"
      class="mb-12px"
    />
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border row-key="id">
      <el-table-column label="编码" prop="code" width="160" show-overflow-tooltip />
      <el-table-column label="名称" prop="name" min-width="130" />
      <el-table-column label="类别" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="row.category === 1 ? 'success' : 'danger'">
            {{ row.category === 1 ? '应发项' : '扣款项' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="取值方式" width="100" align="center">
        <template #default="{ row }">{{ row.calcType === 2 ? '系统计算' : '手工录入' }}</template>
      </el-table-column>
      <el-table-column label="计个税" width="80" align="center">
        <template #default="{ row }">{{ row.category === 1 ? (row.taxable ? '是' : '否') : '-' }}</template>
      </el-table-column>
      <el-table-column label="会计科目" prop="subjectName" min-width="150" show-overflow-tooltip />
      <el-table-column label="排序" prop="sort" width="70" align="center" />
      <el-table-column label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-tag :type="row.status === 0 ? 'success' : 'info'">{{ row.status === 0 ? '启用' : '停用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-hasPermi="['fms:salary:item:save']" link type="primary" @click="openForm(row)">编辑</el-button>
          <el-button
            v-if="row.calcType !== 2"
            v-hasPermi="['fms:salary:item:delete']"
            link
            type="danger"
            @click="handleDelete(row)"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <el-dialog v-model="formVisible" :title="form.id ? '编辑工资项目' : '新增工资项目'" width="560px" append-to-body>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
      <el-form-item label="项目名称" prop="name">
        <el-input v-model="form.name" maxlength="64" placeholder="例如 基本工资、岗位津贴" />
      </el-form-item>
      <el-form-item label="项目编码">
        <el-input v-model="form.code" maxlength="32" placeholder="不填自动生成" />
      </el-form-item>
      <el-form-item label="类别" prop="category">
        <el-radio-group v-model="form.category">
          <el-radio :value="1">应发项</el-radio>
          <el-radio :value="2">扣款项</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="form.category === 1" label="计入个税基数">
        <el-switch v-model="form.taxable" />
      </el-form-item>
      <el-form-item label="会计科目" prop="subjectId">
        <FmsSubjectSelect v-model="form.subjectId" class="!w-full" />
      </el-form-item>
      <el-form-item label="排序">
        <el-input-number v-model="form.sort" :min="0" :controls="false" class="!w-120px" />
      </el-form-item>
      <el-form-item label="状态">
        <el-radio-group v-model="form.status">
          <el-radio :value="0">启用</el-radio>
          <el-radio :value="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>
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
import type { FmsSalaryItemVO } from '@/api/fms/salary'
import { useFmsStore } from '@/views/fms/store/fms'
import FmsSubjectSelect from '@/views/fms/config/subject/components/FmsSubjectSelect.vue'
import type { FormInstance, FormRules } from 'element-plus'

defineOptions({ name: 'FmsSalaryItem' })

const message = useMessage()
const fmsStore = useFmsStore()
const accountSetId = computed(() => fmsStore.getAccountSetId)

const loading = ref(false)
const saving = ref(false)
const list = ref<FmsSalaryItemVO[]>([])

async function loadList() {
  if (!accountSetId.value) return
  loading.value = true
  try {
    list.value = await FmsSalaryApi.getItemList(accountSetId.value)
  } finally {
    loading.value = false
  }
}

const formVisible = ref(false)
const formRef = ref<FormInstance>()
const form = ref<FmsSalaryItemVO>({ name: '', category: 1, taxable: true, status: 0, sort: 0 })
const rules: FormRules = {
  name: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  category: [{ required: true, message: '类别不能为空', trigger: 'change' }],
  subjectId: [{ required: true, message: '会计科目不能为空', trigger: 'change' }]
}

function openForm(row?: FmsSalaryItemVO) {
  form.value = row
    ? { ...row }
    : { name: '', category: 1, taxable: true, status: 0, sort: 0 }
  formVisible.value = true
}

async function submitForm() {
  if (!(await formRef.value?.validate().catch(() => false))) return
  saving.value = true
  try {
    await FmsSalaryApi.saveItem({ ...form.value, accountSetId: accountSetId.value! })
    message.success('保存成功')
    formVisible.value = false
    await loadList()
  } finally {
    saving.value = false
  }
}

async function handleDelete(row: FmsSalaryItemVO) {
  await message.delConfirm()
  await FmsSalaryApi.deleteItem(accountSetId.value!, row.id!)
  message.success('已删除')
  await loadList()
}

watch(accountSetId, loadList)
onMounted(loadList)
</script>
