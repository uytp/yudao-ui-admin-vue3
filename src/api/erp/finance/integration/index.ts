import request from '@/config/axios'

/** ERP-FMS 联动辅助查询：科目映射下拉数据 */
export interface ErpFmsIntegrationSubjectVO {
  id: number // 科目编号
  code: string // 科目编码
  name: string // 科目名称
}

export interface ErpFmsIntegrationHelperVO {
  accountSetId?: number // 进销存默认记账账套编号；未配置时为空
  subjects: ErpFmsIntegrationSubjectVO[] // 该账套下的末级科目列表
}

// 获得科目映射下拉辅助数据（账套编号 + 末级科目列表）
export const getFmsIntegrationHelper = () => {
  return request.get<ErpFmsIntegrationHelperVO>({ url: '/erp/finance-integration/get-helper' })
}
