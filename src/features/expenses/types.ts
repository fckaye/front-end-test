/** Lifecycle of an expense claim, from submission to payout. */
export type ClaimStatus = 'pending' | 'approved' | 'rejected' | 'reimbursed'

export type PaymentMethod = 'personal' | 'corporate'

export type ExpenseCategory = 'travel' | 'meals' | 'software' | 'office' | 'training'

export interface ExpenseClaim {
  id: string
  merchant: string
  category: ExpenseCategory
  /** Amount in USD. Kept as a number for the demo; use integer cents in production. */
  amount: number
  /** ISO date (YYYY-MM-DD) the expense was incurred. */
  date: string
  paymentMethod: PaymentMethod
  status: ClaimStatus
  description?: string
  receiptName?: string
  /** Client/project the expense is re-billed to, when billable. */
  billableTo?: string
}
