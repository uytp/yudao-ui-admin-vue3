import request from '@/config/axios'

/** FMS 财务参数信息 */
export interface FmsFinanceParameterVO {
  accountSetId: number // 账套编号
  standard?: number // 会计制度
  level: number // 科目层级
  subjectCodeRule: string // 科目编码规则
  ledgerBalanceMode: number // 账簿余额方向模式
  voucherReviewRequired: boolean // 结账前是否要求凭证审核
}

/** FMS ERP联动设置 */
export interface FmsErpIntegrationSettingVO {
  accountSetId: number // 账套编号
  erpAutoVoucherEnabled: boolean // ERP单据审核后是否自动生成FMS凭证的全局开关
  defaultBusinessAccountSetId?: number // 进销存默认记账账套编号
  erpDefaultInventorySubjectId?: number // 默认存货科目编号
  erpDefaultIncomeSubjectId?: number // 默认主营业务收入科目编号
  erpDefaultCashDiscountSubjectId?: number // 现金折扣默认科目编号
  erpDefaultCostSubjectId?: number // 默认主营业务成本科目编号
}

// FMS 财务参数 API
export const FmsFinanceParameterApi = {
  // 查询财务参数
  getFinanceParameter: async (accountSetId: number) => {
    return await request.get<FmsFinanceParameterVO | null>({
      url: '/fms/config/finance-parameter/get',
      params: { accountSetId }
    })
  },

  // 修改财务参数
  updateFinanceParameter: async (data: FmsFinanceParameterVO) => {
    return await request.put({ url: '/fms/config/finance-parameter/update', data })
  },

  // 查询ERP联动设置
  getErpIntegrationSetting: async (accountSetId: number) => {
    return await request.get<FmsErpIntegrationSettingVO | null>({
      url: '/fms/config/finance-parameter/get-erp-integration-setting',
      params: { accountSetId }
    })
  },

  // 修改ERP联动设置
  updateErpIntegrationSetting: async (data: FmsErpIntegrationSettingVO) => {
    return await request.put({
      url: '/fms/config/finance-parameter/update-erp-integration-setting',
      data
    })
  }
}
