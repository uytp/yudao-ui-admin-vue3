<template>
  <doc-alert
    title="【设置】账套管理、财务参数、财务指标"
    url="https://doc.iocoder.cn/fms/config/account-set/"
  />
  <ContentWrap v-loading="loading">
    <el-form
      v-if="accountSet"
      ref="formRef"
      :model="formData"
      :rules="formRules"
      :disabled="!fmsStore.isAccountSetWritable"
      label-width="120px"
      class="max-w-960px p-[4px_8px_12px]"
    >
      <section class="mb-28px">
        <el-divider content-position="left">基础参数</el-divider>
        <el-form-item label="公司名称">
          <el-input :model-value="accountSet.companyName" disabled class="w-320px! max-w-full" />
        </el-form-item>
        <el-form-item label="本位币">
          <el-input
            :model-value="currency ? `${currency.code} ${currency.name}` : '-'"
            disabled
            class="w-320px! max-w-full"
          />
        </el-form-item>
        <el-form-item label="启用期间">
          <el-date-picker
            :model-value="accountSet.startTime"
            type="month"
            value-format="x"
            format="YYYY-MM"
            disabled
            class="w-320px! max-w-full"
          />
        </el-form-item>
        <el-form-item label="会计制度">
          <el-select v-model="formData.standard" class="w-320px! max-w-full">
            <el-option
              v-for="item in FMS_ACCOUNTING_STANDARD_OPTIONS"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </section>

      <template v-if="financeParameter">
        <section class="mb-28px">
          <el-divider content-position="left">科目参数</el-divider>
          <el-form-item label="科目级次" prop="level">
            <div class="flex flex-wrap items-center gap-12px">
              <el-select v-model="formData.level" class="w-160px!" @change="handleLevelChange">
                <el-option
                  v-for="level in levelOptions"
                  :key="level"
                  :label="`${level} 级`"
                  :value="level"
                />
              </el-select>
              <el-text type="warning">科目级次和编码长度调大后不能再调小，请谨慎操作</el-text>
            </div>
          </el-form-item>
          <el-form-item label="编码长度" prop="subjectCodeRules">
            <div class="flex flex-wrap gap-8px">
              <div
                v-for="(_, index) in formData.subjectCodeRules"
                :key="index"
                class="flex items-center gap-8px whitespace-nowrap"
              >
                <el-input-number
                  v-model="formData.subjectCodeRules[index]"
                  :min="getRuleMinimum(index)"
                  :max="FMS_SUBJECT_CODE_LENGTH_MAX"
                  controls-position="right"
                  class="w-72px!"
                />
                <span v-if="index < formData.subjectCodeRules.length - 1">-</span>
              </div>
            </div>
          </el-form-item>
        </section>

        <section class="mb-28px">
          <el-divider content-position="left">账簿</el-divider>
          <el-form-item label="账簿余额方向">
            <el-checkbox
              v-model="formData.ledgerBalanceMode"
              :true-value="FMS_LEDGER_BALANCE_MODE.SAME_AS_SUBJECT"
              :false-value="FMS_LEDGER_BALANCE_MODE.OPPOSITE_TO_SUBJECT"
            >
              与科目方向相同
            </el-checkbox>
          </el-form-item>
          <el-form-item label="结账条件">
            <el-checkbox v-model="formData.voucherReviewRequired">
              凭证审核后才允许结账
            </el-checkbox>
          </el-form-item>
        </section>

        <el-form-item>
          <el-button
            type="primary"
            :loading="submitLoading"
            @click="submitForm"
            v-hasPermi="['fms:config:finance-parameter:update']"
            v-if="fmsStore.isAccountSetWritable"
          >
            保存
          </el-button>
        </el-form-item>

      <section class="mb-28px">
        <el-divider content-position="left">ERP联动设置</el-divider>
        <el-form-item label="自动生成凭证">
          <el-checkbox v-model="erpSettingData.erpAutoVoucherEnabled">
            ERP单据审核通过后自动生成FMS记账凭证
          </el-checkbox>
        </el-form-item>
        <el-form-item label="进销存记账账套">
          <el-select
            v-model="erpSettingData.defaultBusinessAccountSetId"
            placeholder="未配置时ERP单据审核会报错，无法生成凭证"
            clearable
            class="w-320px! max-w-full"
          >
            <el-option
              v-for="item in allAccountSetOptions"
              :key="item.id"
              :label="item.companyName"
              :value="item.id"
            />
          </el-select>
          <div class="el-form-item__description">ERP没有账套概念，只按租户归属，这里指定ERP单据记账时使用哪个账套</div>
        </el-form-item>
        <el-form-item label="默认存货科目">
          <el-select
            v-model="erpSettingData.erpDefaultInventorySubjectId"
            placeholder="产品分类未单独配置存货科目时回退使用"
            clearable
            filterable
            class="w-320px! max-w-full"
          >
            <el-option v-for="s in subjectOptions" :key="s.id" :label="`${s.code} ${s.name}`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="默认收入科目">
          <el-select
            v-model="erpSettingData.erpDefaultIncomeSubjectId"
            placeholder="销售出库生成凭证的收入分录使用"
            clearable
            filterable
            class="w-320px! max-w-full"
          >
            <el-option v-for="s in subjectOptions" :key="s.id" :label="`${s.code} ${s.name}`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="现金折扣科目">
          <el-select
            v-model="erpSettingData.erpDefaultCashDiscountSubjectId"
            placeholder="付款单/收款单存在优惠金额时使用"
            clearable
            filterable
            class="w-320px! max-w-full"
          >
            <el-option v-for="s in subjectOptions" :key="s.id" :label="`${s.code} ${s.name}`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="默认成本科目">
          <el-select
            v-model="erpSettingData.erpDefaultCostSubjectId"
            placeholder="存货成本结转（全月一次加权平均法）时使用"
            clearable
            filterable
            class="w-320px! max-w-full"
          >
            <el-option v-for="s in subjectOptions" :key="s.id" :label="`${s.code} ${s.name}`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            :loading="erpSettingSubmitLoading"
            @click="submitErpSetting"
            v-hasPermi="['fms:config:finance-parameter:update']"
            v-if="fmsStore.isAccountSetWritable"
          >
            保存ERP联动设置
          </el-button>
        </el-form-item>
      </section>
      </template>
      <el-alert
        v-else
        :title="
          accountSet.initialized
            ? '当前账套缺少财务参数，请检查初始化数据'
            : '当前账套尚未初始化，请先完成账套初始化'
        "
        type="info"
        show-icon
        :closable="false"
      />
    </el-form>
    <el-empty v-else description="请选择账套" />
  </ContentWrap>
</template>

<script lang="ts" setup>
import type { FormInstance, FormRules } from 'element-plus'
import { FmsAccountSetApi } from '@/api/fms/config/account-set'
import type { FmsAccountSetVO } from '@/api/fms/config/account-set'
import { FmsCurrencyApi } from '@/api/fms/config/currency'
import type { FmsCurrencyVO } from '@/api/fms/config/currency'
import { FmsFinanceParameterApi } from '@/api/fms/config/finance-parameter'
import type { FmsFinanceParameterVO } from '@/api/fms/config/finance-parameter'
import type { FmsErpIntegrationSettingVO } from '@/api/fms/config/finance-parameter'
import { getSubjectSimpleList } from '@/api/fms/config/subject'
import type { FmsSubjectVO } from '@/api/fms/config/subject'
import { useFmsStore } from '@/views/fms/store/fms'
import {
  FMS_ACCOUNTING_STANDARD_OPTIONS,
  FMS_DEFAULT_SUBJECT_CODE_RULE,
  FMS_DEFAULT_SUBJECT_LEVEL,
  FMS_LEDGER_BALANCE_MODE,
  FMS_SUBJECT_CODE_LENGTH_MAX,
  FMS_SUBJECT_CODE_LENGTH_MIN,
  FMS_SUBJECT_LEVEL_MAX
} from '@/views/fms/utils/constants'

defineOptions({ name: 'FmsFinanceParameter' })

interface FinanceParameterFormData {
  standard: number // 会计制度
  level: number // 科目级次
  subjectCodeRules: number[] // 科目编码规则
  ledgerBalanceMode: number // 账簿余额方向模式
  voucherReviewRequired: boolean // 结账前是否要求凭证审核
}

const message = useMessage() // 消息弹窗
const fmsStore = useFmsStore() // FMS 状态

const accountSetId = computed(() => fmsStore.getAccountSetId) // 当前账套编号
const loading = ref(false) // 页面加载中
const submitLoading = ref(false) // 提交按钮加载中
const accountSet = ref<FmsAccountSetVO>() // 账套信息
const currency = ref<FmsCurrencyVO>() // 本位币信息
const financeParameter = ref<FmsFinanceParameterVO>() // 财务参数
const originalLevel = ref(FMS_DEFAULT_SUBJECT_LEVEL) // 原科目级次
const originalRules = ref(parseSubjectCodeRules(FMS_DEFAULT_SUBJECT_CODE_RULE)) // 原科目编码规则
const formData = reactive<FinanceParameterFormData>(createEmptyFormData())
const erpSettingData = reactive<Omit<FmsErpIntegrationSettingVO, 'accountSetId'>>(createEmptyErpSettingData())
const erpSettingSubmitLoading = ref(false) // ERP联动设置提交按钮加载中
const allAccountSetOptions = ref<FmsAccountSetVO[]>([]) // 全部账套列表（用于"进销存记账账套"下拉，可能跨账套引用）
const subjectOptions = ref<FmsSubjectVO[]>([]) // 当前账套下的末级科目精简列表
const formRules = reactive<FormRules<FinanceParameterFormData>>({
  standard: [{ required: true, message: '请选择会计制度', trigger: 'change' }],
  level: [{ required: true, message: '请选择科目级次', trigger: 'change' }],
  subjectCodeRules: [{ required: true, message: '请设置各级编码长度', trigger: 'change' }]
})
const formRef = ref<FormInstance>() // 表单 Ref
const levelOptions = computed(() =>
  Array.from(
    { length: FMS_SUBJECT_LEVEL_MAX - originalLevel.value + 1 },
    (_, index) => originalLevel.value + index
  )
)

watch(accountSetId, () => getParameterData())

/** 查询财务参数 */
async function getParameterData() {
  const currentAccountSetId = accountSetId.value
  if (!currentAccountSetId) {
    accountSet.value = undefined
    currency.value = undefined
    financeParameter.value = undefined
    resetFormData()
    resetErpSettingData()
    return
  }

  loading.value = true
  try {
    // 查询账套、财务参数、币别、ERP联动设置、全部账套列表、当前账套科目列表
    const [accountSetData, financeParameterData, currencyList, erpSettingData2, allAccountSets, subjectList] =
      await Promise.all([
      FmsAccountSetApi.getAccountSet(currentAccountSetId),
      FmsFinanceParameterApi.getFinanceParameter(currentAccountSetId),
      FmsCurrencyApi.getCurrencySimpleList(currentAccountSetId),
      FmsFinanceParameterApi.getErpIntegrationSetting(currentAccountSetId),
      FmsAccountSetApi.getAccountSetList(),
      getSubjectSimpleList(currentAccountSetId)
    ])
    if (accountSetId.value !== currentAccountSetId) return

    // 更新基础参数展示数据
    accountSet.value = accountSetData
    currency.value = currencyList.find((item) => item.id === accountSetData.currencyId)
    financeParameter.value = financeParameterData || undefined

    // 更新 ERP 联动设置展示数据
    allAccountSetOptions.value = allAccountSets
    // 末级科目：没有被任何科目当作 parentId 引用的，就是末级
    const parentIds = new Set(subjectList.map((s) => s.parentId).filter((id) => !!id))
    subjectOptions.value = subjectList.filter((s) => !parentIds.has(s.id))
    if (erpSettingData2) {
      Object.assign(erpSettingData, {
        erpAutoVoucherEnabled: erpSettingData2.erpAutoVoucherEnabled,
        defaultBusinessAccountSetId: erpSettingData2.defaultBusinessAccountSetId,
        erpDefaultInventorySubjectId: erpSettingData2.erpDefaultInventorySubjectId,
        erpDefaultIncomeSubjectId: erpSettingData2.erpDefaultIncomeSubjectId,
        erpDefaultCashDiscountSubjectId: erpSettingData2.erpDefaultCashDiscountSubjectId,
        erpDefaultCostSubjectId: erpSettingData2.erpDefaultCostSubjectId
      })
    } else {
      resetErpSettingData()
    }

    // 回显财务参数
    if (!financeParameterData) {
      resetFormData()
      return
    }
    originalLevel.value = financeParameterData.level
    originalRules.value = parseSubjectCodeRules(financeParameterData.subjectCodeRule)
    Object.assign(formData, {
      standard: accountSetData.standard,
      level: financeParameterData.level,
      subjectCodeRules: [...originalRules.value],
      ledgerBalanceMode: financeParameterData.ledgerBalanceMode,
      voucherReviewRequired: financeParameterData.voucherReviewRequired
    })
  } finally {
    if (accountSetId.value === currentAccountSetId) {
      loading.value = false
    }
  }
}

/** 科目级次变更 */
function handleLevelChange(level: number) {
  while (formData.subjectCodeRules.length < level) {
    formData.subjectCodeRules.push(FMS_SUBJECT_CODE_LENGTH_MIN)
  }
  formData.subjectCodeRules.splice(level)
}

/** 获得编码长度最小值 */
function getRuleMinimum(index: number) {
  return originalRules.value[index] || FMS_SUBJECT_CODE_LENGTH_MIN
}

/** 提交表单 */
async function submitForm() {
  if (!formRef.value || !accountSetId.value) return
  const valid = await formRef.value.validate()
  if (!valid) return

  submitLoading.value = true
  try {
    // 更新财务参数
    await FmsFinanceParameterApi.updateFinanceParameter({
      accountSetId: accountSetId.value,
      standard: formData.standard,
      level: formData.level,
      subjectCodeRule: formData.subjectCodeRules.join('-'),
      ledgerBalanceMode: formData.ledgerBalanceMode,
      voucherReviewRequired: formData.voucherReviewRequired
    })

    // 刷新财务参数
    message.success('财务参数保存成功')
    await getParameterData()
  } finally {
    submitLoading.value = false
  }
}

/** 解析科目编码规则 */
function parseSubjectCodeRules(rule: string) {
  return rule.split('-').map(Number)
}

/** 重置表单 */
function resetFormData() {
  originalLevel.value = FMS_DEFAULT_SUBJECT_LEVEL
  originalRules.value = parseSubjectCodeRules(FMS_DEFAULT_SUBJECT_CODE_RULE)
  Object.assign(formData, createEmptyFormData())
}

/** 创建表单默认值 */
function createEmptyFormData(): FinanceParameterFormData {
  return {
    standard: FMS_ACCOUNTING_STANDARD_OPTIONS[0].value,
    level: FMS_DEFAULT_SUBJECT_LEVEL,
    subjectCodeRules: parseSubjectCodeRules(FMS_DEFAULT_SUBJECT_CODE_RULE),
    ledgerBalanceMode: FMS_LEDGER_BALANCE_MODE.SAME_AS_SUBJECT,
    voucherReviewRequired: true
  }
}

/** 创建 ERP 联动设置默认值 */
function createEmptyErpSettingData(): Omit<FmsErpIntegrationSettingVO, 'accountSetId'> {
  return {
    erpAutoVoucherEnabled: false,
    defaultBusinessAccountSetId: undefined,
    erpDefaultInventorySubjectId: undefined,
    erpDefaultIncomeSubjectId: undefined,
    erpDefaultCashDiscountSubjectId: undefined,
    erpDefaultCostSubjectId: undefined
  }
}

/** 重置 ERP 联动设置表单 */
function resetErpSettingData() {
  Object.assign(erpSettingData, createEmptyErpSettingData())
}

/** 提交 ERP 联动设置 */
async function submitErpSetting() {
  if (!accountSetId.value) return
  erpSettingSubmitLoading.value = true
  try {
    await FmsFinanceParameterApi.updateErpIntegrationSetting({
      accountSetId: accountSetId.value,
      ...erpSettingData
    })
    message.success('ERP联动设置保存成功')
    await getParameterData()
  } finally {
    erpSettingSubmitLoading.value = false
  }
}

/** 初始化 */
onMounted(() => {
  getParameterData()
})
</script>
