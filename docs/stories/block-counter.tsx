import type { Table } from 'kit/drawn'

// The kit's own example mod (example/hooks/view.tsx), drawn as the desktop shows it.
import { counterPane } from '../../example/hooks/view'

export const Counter = (table: Table) =>
  counterPane({ table, variant: 'drawn', count: 12, bodyColumns: 50, press: () => undefined })
