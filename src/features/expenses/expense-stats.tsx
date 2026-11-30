import type { FC } from 'react'
import { CheckCircle, Clock, Wallet02 } from '@untitledui/icons'
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon'
import { currency } from './data'
import type { ExpenseClaim } from './types'

interface StatCardProps {
  label: string
  value: string
  footnote: string
  icon: FC<{ className?: string }>
  color: 'brand' | 'warning' | 'success'
}

/**
 * Simple KPI card. Untitled UI's "metrics" cards are a PRO component, so this one is
 * composed from free primitives (FeaturedIcon + design tokens) instead.
 */
const StatCard = ({ label, value, footnote, icon, color }: StatCardProps) => (
  <div className="flex items-start gap-4 rounded-xl bg-primary p-5 shadow-xs ring-1 ring-secondary ring-inset">
    <FeaturedIcon icon={icon} color={color} theme="light" size="lg" />
    <div className="flex min-w-0 flex-col gap-1">
      <p className="text-sm font-medium text-tertiary">{label}</p>
      <p className="text-display-xs font-semibold text-primary">{value}</p>
      <p className="text-sm text-tertiary">{footnote}</p>
    </div>
  </div>
)

export const ExpenseStats = ({ claims }: { claims: ExpenseClaim[] }) => {
  const sum = (list: ExpenseClaim[]) => list.reduce((total, claim) => total + claim.amount, 0)

  const pending = claims.filter((claim) => claim.status === 'pending')
  const approved = claims.filter((claim) => claim.status === 'approved')
  const reimbursed = claims.filter((claim) => claim.status === 'reimbursed')

  return (
    <section aria-label="Expense summary" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <StatCard label="Awaiting approval" value={currency.format(sum(pending))} footnote={`${pending.length} claim(s) in review`} icon={Clock} color="warning" />
      <StatCard label="Approved" value={currency.format(sum(approved))} footnote={`${approved.length} claim(s) ready to pay`} icon={CheckCircle} color="success" />
      <StatCard label="Reimbursed" value={currency.format(sum(reimbursed))} footnote={`${reimbursed.length} claim(s) paid out`} icon={Wallet02} color="brand" />
    </section>
  )
}
