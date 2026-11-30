import { useState } from 'react'
import { CheckCircle, XClose } from '@untitledui/icons'
import { ButtonUtility } from '@/components/base/buttons/button-utility'
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon'
import { initialClaims } from '@/features/expenses/data'
import { ExpenseForm } from '@/features/expenses/expense-form'
import { ExpenseStats } from '@/features/expenses/expense-stats'
import { ExpenseTable } from '@/features/expenses/expense-table'
import type { ExpenseClaim } from '@/features/expenses/types'

/**
 * Demo page: an employee expense-claim dashboard.
 * State lives here and is passed down – swap `useState` for a data-fetching
 * library (TanStack Query, SWR…) once a real API exists.
 */
export const ExpensesDashboard = () => {
  const [claims, setClaims] = useState<ExpenseClaim[]>(initialClaims)
  const [lastSubmitted, setLastSubmitted] = useState<ExpenseClaim | null>(null)

  const handleSubmit = (draft: Omit<ExpenseClaim, 'id' | 'status'>) => {
    // Mock ID generation – a backend would return the persisted record.
    const nextNumber = Math.max(...claims.map((claim) => Number(claim.id.split('-')[1])), 1000) + 1
    const claim: ExpenseClaim = { ...draft, id: `EXP-${nextNumber}`, status: 'pending' }

    setClaims((current) => [claim, ...current])
    setLastSubmitted(claim)
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col gap-8 px-4 py-8 lg:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-display-xs font-semibold text-primary">Expenses</h1>
        <p className="text-md text-tertiary">Submit receipts for reimbursement and keep track of your claims.</p>
      </header>

      <ExpenseStats claims={claims} />

      {lastSubmitted && (
        <div role="status" className="flex items-start gap-4 rounded-xl bg-primary p-4 shadow-xs ring-1 ring-secondary ring-inset">
          <FeaturedIcon icon={CheckCircle} color="success" theme="outline" size="md" />
          <div className="flex flex-1 flex-col gap-1 pt-0.5">
            <p className="text-sm font-semibold text-primary">Claim {lastSubmitted.id} submitted</p>
            <p className="text-sm text-tertiary">Your manager has been notified. You'll get an email once it's reviewed.</p>
          </div>
          <ButtonUtility icon={XClose} size="xs" color="tertiary" tooltip="Dismiss" onClick={() => setLastSubmitted(null)} />
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="new-claim-heading" className="rounded-xl bg-primary p-5 shadow-xs ring-1 ring-secondary ring-inset lg:p-6">
          <div className="mb-6 flex flex-col gap-1">
            <h2 id="new-claim-heading" className="text-lg font-semibold text-primary">
              New expense claim
            </h2>
            <p className="text-sm text-tertiary">Fields marked with * are required.</p>
          </div>
          <ExpenseForm onSubmit={handleSubmit} />
        </section>

        <ExpenseTable claims={claims} />
      </div>
    </main>
  )
}
