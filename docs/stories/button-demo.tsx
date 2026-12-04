import { drawnButton, drawnOf, type Table } from 'kit/drawn'

import { buttonArt } from './art'

export function ButtonDemo(table: Table) {
  const drawn = drawnOf(table, 'drawn')!
  return (
    <drawn.Box flexDirection="row" columnGap="xs" padding="sm">
      {drawnButton(drawn, {
        key: 'drawn-deploy',
        clientKey: 'deploy',
        drawing: buttonArt({ label: 'Deploy', tone: 'primary', isLit: false }),
        litDrawing: buttonArt({ label: 'Deploy', tone: 'primary', isLit: true }),
        alt: 'Deploy',
        message: 'deploy',
      })}
      {drawnButton(drawn, {
        key: 'drawn-cancel',
        clientKey: 'cancel',
        drawing: buttonArt({ label: 'Cancel', tone: 'outline', isLit: false }),
        litDrawing: buttonArt({ label: 'Cancel', tone: 'outline', isLit: true }),
        alt: 'Cancel',
        message: 'cancel',
      })}
    </drawn.Box>
  )
}
