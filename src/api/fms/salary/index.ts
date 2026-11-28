import request from '@/config/axios'

/** 工资项目类别 */
export const FMS_SALARY_ITEM_CATEGORY = { GROSS: 1, DEDUCTION: 2 } as const
/** 工资项目取值方式 */
export const FMS_SALARY_ITEM_CALC_TYPE = { MANUAL: 1, SYSTEM: 2 } as const

/** 工资项目 */
export interface FmsSalaryItemVO {
  id?: number
  accountSetId?: number
  code?: string
  name: string
  category: number // 1 应发项 2 扣款项
  calcType?: number // 1 手工录入 2 系统计算
  taxable?: boolean
  subjectId?: number
  subjectName?: string
  sort?: number
  status?: number
  remark?: string
}

/** 员工薪酬档案 */
export interface FmsSalaryEmployeeVO {
  id?: number
  accountSetId?: number
  auxiliaryItemId: number
  employeeCode?: string
  employeeName?: string
  baseSalary?: number
  socialBase?: number
  fundBase?: number
  socialPersonalRate?: number
  socialCompanyRate?: number
  fundPersonalRate?: number
  fundCompanyRate?: number
  entryDate?: string
  leaveDate?: string
  status?: number
  remark?: string
}

/** 个税专项附加扣除 */
export interface FmsSalaryTaxDeductionVO {
  id?: number
  accountSetId?: number
  employeeId: number
  employeeName?: string
  startPeriod: string
  endPeriod?: string
  childEducation?: number
  continueEducation?: number
  housingLoan?: number
  housingRent?: number
  elderCare?: number
  infantCare?: number
  otherDeduction?: number
  monthlyTotal?: number
}

/** 工资核算请求的单个工资项取值 */
export interface FmsSalaryItemValue {
  itemId: number
  amount: number
}

/** 工资核算请求的单个员工取值 */
export interface FmsSalaryEmployeeItem {
  employeeId: number
  items: FmsSalaryItemValue[]
}

/** 工资表明细（单个员工） */
export interface FmsSalarySheetItemVO {
  employeeId: number
  employeeCode?: string
  employeeName?: string
  grossSalary: number
  socialPersonal: number
  socialCompany: number
  fundPersonal: number
  fundCompany: number
  taxableIncome: number
  cumulativeIncome: number
  cumulativeDeduction: number
  cumulativeSpecialDeduction: number
  cumulativeAdditionalDeduction: number
  cumulativeTaxableIncome: number
  cumulativeTaxPayable: number
  cumulativeTaxPaid: number
  taxAmount: number
  deductionTotal: number
  netSalary: number
  itemValues: { itemId: number; itemCode: string; amount: number }[]
}

/** 月度工资表 */
export interface FmsSalarySheetVO {
  id?: number
  period: string
  status: number // 0 草稿 1 已核算 2 已生成凭证
  voucherId?: number
  voucherNo?: string
  payVoucherId?: number
  payVoucherNo?: string
  totalGross: number
  totalDeduction: number
  totalNet: number
  items: FmsSalaryItemVO[]
  employeeItems: FmsSalarySheetItemVO[]
}

// FMS 工资 API
export const FmsSalaryApi = {
  // 工资项目
  getItemList: async (accountSetId: number) => {
    return await request.get<FmsSalaryItemVO[]>({ url: '/fms/salary/item/list', params: { accountSetId } })
  },
  saveItem: async (data: FmsSalaryItemVO & { accountSetId: number }) => {
    return await request.post<number>({ url: '/fms/salary/item/save', data })
  },
  deleteItem: async (accountSetId: number, id: number) => {
    return await request.delete({ url: '/fms/salary/item/delete', params: { accountSetId, id } })
  },

  // 员工薪酬档案
  getEmployeeList: async (accountSetId: number, status?: number) => {
    return await request.get<FmsSalaryEmployeeVO[]>({
      url: '/fms/salary/employee/list',
      params: { accountSetId, status }
    })
  },
  saveEmployee: async (data: FmsSalaryEmployeeVO & { accountSetId: number }) => {
    return await request.post<number>({ url: '/fms/salary/employee/save', data })
  },
  deleteEmployee: async (accountSetId: number, id: number) => {
    return await request.delete({ url: '/fms/salary/employee/delete', params: { accountSetId, id } })
  },

  // 个税专项附加扣除
  getDeductionList: async (accountSetId: number, employeeId?: number) => {
    return await request.get<FmsSalaryTaxDeductionVO[]>({
      url: '/fms/salary/deduction/list',
      params: { accountSetId, employeeId }
    })
  },
  saveDeduction: async (data: FmsSalaryTaxDeductionVO & { accountSetId: number }) => {
    return await request.post<number>({ url: '/fms/salary/deduction/save', data })
  },
  deleteDeduction: async (accountSetId: number, id: number) => {
    return await request.delete({ url: '/fms/salary/deduction/delete', params: { accountSetId, id } })
  },

  // 月度工资核算
  getSheet: async (accountSetId: number, period: string) => {
    return await request.get<FmsSalarySheetVO>({ url: '/fms/salary/sheet/get', params: { accountSetId, period } })
  },
  calcSheet: async (data: {
    accountSetId: number
    period: string
    employeeItems: FmsSalaryEmployeeItem[]
  }) => {
    return await request.post<number>({ url: '/fms/salary/sheet/calculate', data })
  },
  generateVoucher: async (accountSetId: number, period: string) => {
    return await request.post<number>({
      url: '/fms/salary/sheet/generate-voucher',
      data: { accountSetId, period }
    })
  },
  revokeVoucher: async (accountSetId: number, period: string) => {
    return await request.delete({ url: '/fms/salary/sheet/revoke-voucher', params: { accountSetId, period } })
  },
  payVoucher: async (data: { accountSetId: number; period: string; paySubjectId: number }) => {
    return await request.post<number>({ url: '/fms/salary/sheet/pay', data })
  }
}
