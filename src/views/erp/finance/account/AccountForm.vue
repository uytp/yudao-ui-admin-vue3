<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入名称" />
      </el-form-item>
      <el-form-item label="编码" prop="no">
        <el-input v-model="formData.no" placeholder="请输入编码" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="排序" prop="sort">
        <el-input v-model="formData.sort" placeholder="请输入排序" />
      </el-form-item>
      <el-form-item label="对应FMS科目" prop="fmsSubjectId">
        <el-select
          v-model="formData.fmsSubjectId"
          placeholder="未绑定则该账户下的收付款单无法生成FMS凭证"
          clearable
          filterable
          style="width: 100%"
        >
          <el-option
            v-for="subject in fmsSubjectOptions"
            :key="subject.id"
            :label="`${subject.code} ${subject.name}`"
            :value="subject.id"
          />
        </el-select>
        <div v-if="!fmsAccountSetId" class="el-form-item__description">尚未配置进销存默认记账账套，暂无法选择科目，请先到 FMS 财务参数里配置</div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { AccountApi, AccountVO } from '@/api/erp/finance/account'
import { getFmsIntegrationHelper, ErpFmsIntegrationSubjectVO } from '@/api/erp/finance/integration'

/** ERP 结算 表单 */
defineOptions({ name: 'AccountForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: undefined,
  no: undefined,
  remark: undefined,
  status: undefined,
  sort: undefined,
  defaultStatus: undefined,
  fmsSubjectId: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '开启状态不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '排序不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref
const fmsSubjectOptions = ref<ErpFmsIntegrationSubjectVO[]>([]) // FMS 科目下拉选项
const fmsAccountSetId = ref<number>() // 进销存默认记账账套编号（未配置时为空）

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AccountApi.getAccount(id)
    } finally {
      formLoading.value = false
    }
  }
  await getFmsSubjectOptions()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as AccountVO
    if (formType.value === 'create') {
      await AccountApi.createAccount(data)
      message.success(t('common.createSuccess'))
    } else {
      await AccountApi.updateAccount(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: undefined,
    no: undefined,
    remark: undefined,
    status: undefined,
    sort: undefined,
    defaultStatus: undefined,
    fmsSubjectId: undefined
  }
  formRef.value?.resetFields()
}

/** 获得 FMS 科目下拉选项（对应FMS科目映射用） */
const getFmsSubjectOptions = async () => {
  const data = await getFmsIntegrationHelper()
  fmsAccountSetId.value = data.accountSetId
  fmsSubjectOptions.value = data.subjects || []
}
</script>
