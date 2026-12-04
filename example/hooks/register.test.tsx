import { expect, test } from 'claude-code/testing'

import { alts, click } from './testing'

const PANE = {
  plugin: 'kit-counter',
  component: 'Pane',
  requestId: 'kit-counter',
  props: { title: 'Counter', isFocused: false, bodyColumns: 50, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
} as const

test('on the desktop, the drawn buttons count and reset', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ cwd: '/repo', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  // Pictures, not native buttons: the desktop draws every Button as its own.
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await click(ui, 'add')
  await click(ui, 'add')
  expect(await alts(ui)).toContain('Count: 2')
  await click(ui, 'reset')
  expect(await alts(ui)).toContain('Count: 0')
  await ui.unmount()
})

test('a post this mod never draws changes nothing', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ cwd: '/repo', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.post('add-ten', { in: 'add' })
  expect(await alts(ui)).toContain('Count: 0')
  await ui.unmount()
})

test('on the terminal, engine Buttons count, with a hotkey', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  await $.session.start({ cwd: '/repo', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Button', key: 'add' }))?.props.hotkey).toBe('a')
  await ui.press({ key: 'add' })
  expect(await ui.find({ type: 'Text', text: /^Count: 1$/ })).toBeDefined()
  await ui.unmount()
})
