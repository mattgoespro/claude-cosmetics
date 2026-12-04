// Sample states for scripts/preview.ts: each draws the mod's own view with fixed data.
import { counterPane } from './hooks/view'

// Where the views' Client modules (`./overlay.ts`) resolve from.
export const hooksDir = 'hooks'

function pane(variant: 'drawn' | 'button', count: number) {
  return (table: Record<string, unknown>) => counterPane({ table: table as never, variant, count, bodyColumns: 50, press: () => undefined })
}

export const previews = [
  { name: 'Counter desktop', surface: 'desktop' as const, bodyColumns: 50, bodyRows: 8, render: pane('drawn', 3) },
  { name: 'Counter terminal', surface: 'terminal' as const, bodyColumns: 50, bodyRows: 6, render: pane('button', 3) },
]
