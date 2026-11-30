import { useMemo, useState } from 'react'
import { FileSearch02, SearchLg } from '@untitledui/icons'
import { EmptyState } from '@/components/application/empty-state/empty-state'
import { Table, TableCard } from '@/components/application/table/table'
import { Badge, BadgeWithDot } from '@/components/base/badges/badges'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import { categoryLabel, currency, formatDate, statusBadge } from './data'
import type { ExpenseClaim } from './types'

export const ExpenseTable = ({ claims }: { claims: ExpenseClaim[] }) => {
  const [query, setQuery] = useState('')

  // Client-side search over the fields a user would naturally type.
  const visibleClaims = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return claims
    return claims.filter((claim) =>
      [claim.id, claim.merchant, categoryLabel(claim.category), claim.billableTo ?? ''].some((field) => field.toLowerCase().includes(needle)),
    )
  }, [claims, query])

  return (
    <TableCard.Root>
      <TableCard.Header
        title="Recent claims"
        badge={<Badge color="gray" size="sm">{claims.length} total</Badge>}
        description="Track the status of everything you've submitted."
        contentTrailing={
          <Input size="sm" aria-label="Search claims" placeholder="Search claims" icon={SearchLg} value={query} onChange={setQuery} className="w-full md:w-64" />
        }
      />

      {visibleClaims.length === 0 ? (
        <EmptyState size="sm" className="py-10">
          <EmptyState.Header pattern="circle">
            <EmptyState.FeaturedIcon icon={FileSearch02} color="gray" theme="modern" />
          </EmptyState.Header>
          <EmptyState.Content>
            <EmptyState.Title>No claims found</EmptyState.Title>
            <EmptyState.Description>Nothing matches “{query}”. Try a different merchant, category or claim ID.</EmptyState.Description>
          </EmptyState.Content>
          <EmptyState.Footer>
            <Button color="secondary" size="md" onClick={() => setQuery('')}>
              Clear search
            </Button>
          </EmptyState.Footer>
        </EmptyState>
      ) : (
        <Table aria-label="Expense claims" size="sm">
          <Table.Header>
            <Table.Head id="merchant" label="Merchant" isRowHeader className="w-full" />
            <Table.Head id="date" label="Date" />
            <Table.Head id="amount" label="Amount" />
            <Table.Head id="status" label="Status" />
          </Table.Header>
          <Table.Body items={visibleClaims}>
            {(claim) => (
              <Table.Row id={claim.id}>
                <Table.Cell>
                  <div className="flex flex-col">
                    <span className="font-medium text-primary">{claim.merchant}</span>
                    <span className="text-tertiary">
                      {claim.id} · {categoryLabel(claim.category)}
                    </span>
                  </div>
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">{formatDate(claim.date)}</Table.Cell>
                <Table.Cell className="whitespace-nowrap font-medium text-primary">{currency.format(claim.amount)}</Table.Cell>
                <Table.Cell>
                  <BadgeWithDot type="pill-color" size="sm" color={statusBadge[claim.status].color}>
                    {statusBadge[claim.status].label}
                  </BadgeWithDot>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      )}
    </TableCard.Root>
  )
}
