import { BookOpen01, Monitor01, Package, Plane, ShoppingBag01 } from '@untitledui/icons'
import type { SelectItemType } from '@/components/base/select/select'
import type { ClaimStatus, ExpenseCategory, ExpenseClaim, PaymentMethod } from './types'

/** Select options for the category field – Untitled UI's Select takes `{ id, label, icon }` items. */
export const categoryOptions: (SelectItemType & { id: ExpenseCategory })[] = [
  { id: 'travel', label: 'Travel & lodging', icon: Plane },
  { id: 'meals', label: 'Meals & entertainment', icon: ShoppingBag01 },
  { id: 'software', label: 'Software & subscriptions', icon: Monitor01 },
  { id: 'office', label: 'Office supplies', icon: Package },
  { id: 'training', label: 'Training & education', icon: BookOpen01 },
]

export const categoryLabel = (id: ExpenseCategory) => categoryOptions.find((option) => option.id === id)?.label ?? id

export const paymentMethodOptions: { value: PaymentMethod; label: string; hint: string }[] = [
  { value: 'personal', label: 'Personal card', hint: 'Paid out of pocket – reimbursed with your next payroll.' },
  { value: 'corporate', label: 'Corporate card', hint: 'Charged to your company card – no reimbursement needed.' },
]

/** Badge colour per status (maps to Untitled UI badge colour tokens). */
export const statusBadge: Record<ClaimStatus, { label: string; color: 'warning' | 'success' | 'error' | 'brand' }> = {
  pending: { label: 'Pending', color: 'warning' },
  approved: { label: 'Approved', color: 'success' },
  rejected: { label: 'Rejected', color: 'error' },
  reimbursed: { label: 'Reimbursed', color: 'brand' },
}

/** Seed data so the dashboard is not empty on first load. */
export const initialClaims: ExpenseClaim[] = [
  { id: 'EXP-1042', merchant: 'Delta Air Lines', category: 'travel', amount: 486.2, date: '2026-11-18', paymentMethod: 'corporate', status: 'approved', billableTo: 'Acme Corp – Q4 onsite' },
  { id: 'EXP-1041', merchant: 'Figma', category: 'software', amount: 45, date: '2026-11-15', paymentMethod: 'personal', status: 'reimbursed' },
  { id: 'EXP-1040', merchant: 'Blue Bottle Coffee', category: 'meals', amount: 38.5, date: '2026-11-12', paymentMethod: 'personal', status: 'pending' },
  { id: 'EXP-1039', merchant: 'O’Reilly Learning', category: 'training', amount: 499, date: '2026-11-05', paymentMethod: 'personal', status: 'rejected' },
  { id: 'EXP-1038', merchant: 'Staples', category: 'office', amount: 72.94, date: '2026-10-29', paymentMethod: 'personal', status: 'reimbursed' },
]

export const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export const formatDate = (isoDate: string) =>
  // Parse as a local date (not UTC midnight) so the day never shifts by time zone.
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
