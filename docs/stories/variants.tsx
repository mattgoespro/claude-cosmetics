import type { Table } from 'kit/drawn'
import { variantOf } from 'kit/drawn'

// The kit's example mod: one pure view, drawn three ways.
import { counterPane } from '../../example/hooks/view'

const pane = (table: Table, surface: string, isClientDown: boolean) =>
  counterPane({ table, variant: variantOf({ surface, isClientDown }), count: 3, bodyColumns: 46, press: () => undefined })

export const Desktop = (table: Table) => pane(table, 'desktop', false)
export const Terminal = (table: Table) => pane(table, 'terminal', false)
export const ClientsDown = (table: Table) => pane(table, 'desktop', true)
