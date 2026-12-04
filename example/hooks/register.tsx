import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { variantOf } from './drawn'
import { counterPane, type Press } from './view'

const PANE = 'kit-counter'

const count = atom({ plugin: 'kit-counter', key: 'count' } as const, 0)
const isClientDown = atom({ plugin: 'kit-counter', key: 'isClientDown' } as const, false)

// An overlay's post comes from drawing code: act only on a message this mod draws.
function pressOf(data: unknown): Press | undefined {
  return data === 'add' || data === 'reset' ? data : undefined
}

async function act($: EngineInterface, press: Press): Promise<void> {
  await update($, count, prior => (press === 'add' ? prior + 1 : 0))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const started = await next(e)
    // Each session tries the drawn variant again.
    await update($, isClientDown, () => false)
    $.ui.open({ id: PANE, title: 'Counter' }).catch(() => undefined)
    return started
  })

  // A Client that fails drops every surface to engine Buttons for the rest of the session.
  on('ui.fault', async ($, e, next) => {
    await update($, isClientDown, () => true)
    return next(e)
  })

  on('ui.message', async ($, e, next) => {
    if (e.module !== 'hooks/overlay.ts') {
      return next(e)
    }
    const press = pressOf(e.data)
    if (press !== undefined) {
      await act($, press)
    }
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const [n, isDown] = await Promise.all([read($, count), read($, isClientDown)])
    return counterPane({
      table: $.ui.resolve(e),
      variant: variantOf({ surface: e.surface, isClientDown: isDown }),
      count: n,
      bodyColumns: e.props.bodyColumns,
      press: press => void act($, press),
    })
  })
}
