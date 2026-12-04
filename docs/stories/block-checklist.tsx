import type { Table } from 'kit/drawn'

// A checklist mod built with the kit by an agent following skill/SKILL.md.
import { checklistPane } from '../blocks/checklist/view'

const ITEMS = [
  { id: 1, text: 'Write the release notes', isDone: true },
  { id: 2, text: 'Run the migration on staging', isDone: false },
  { id: 3, text: 'Ask design about the empty state', isDone: false },
  { id: 4, text: 'Reconcile the quarterly vendor invoices against the purchase-order ledger', isDone: false },
]

export const Checklist = (table: Table) =>
  checklistPane({ table, variant: 'drawn', items: ITEMS, bodyColumns: 50, add: () => undefined, act: () => undefined })
