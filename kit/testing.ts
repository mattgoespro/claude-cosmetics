// claude-cosmetics 0.2.0 · tested on Claude Code 2.1.326 and 2.1.334 · added by npx claude-cosmetics add · source: kit/testing.ts
// Helpers for `claude plugin test`, typed loosely so they take any mounted drawing.

type Found = { readonly key?: string; readonly props: Record<string, unknown> }
type Mounted = {
  findAll: (query: never) => Promise<Found[]>
  pointer: (event: never) => Promise<void>
}

/**
 * A left click on an overlay Client (drawn.tsx), by its clientKey: what a person's press posts.
 * The overlay posts on the down, so a press that removes its own control (a delete) has no Client
 * left for the up: the up is sent only while that Client is still drawn.
 */
export async function click(ui: Pick<Mounted, 'pointer' | 'findAll'>, clientKey: string): Promise<void> {
  await ui.pointer({ type: 'down', x: 1, y: 0, button: 'left', in: clientKey } as never)
  if ((await keysOf(ui, 'Client', clientKey)).includes(clientKey)) {
    await ui.pointer({ type: 'up', x: 1, y: 0, button: 'left', in: clientKey } as never)
  }
}

// Every Svg's alt text, in drawing order: the readable account of a drawn pane.
export async function alts(ui: Pick<Mounted, 'findAll'>): Promise<string[]> {
  return (await ui.findAll({ type: 'Svg' } as never)).map(found => String(found.props.alt))
}

// Whether any Svg's source or alt matches: for text drawn inside a picture.
export async function isDrawn(ui: Pick<Mounted, 'findAll'>, pattern: RegExp): Promise<boolean> {
  const found = await ui.findAll({ type: 'Svg' } as never)
  return found.some(one => pattern.test(String(one.props.source)) || pattern.test(String(one.props.alt)))
}

// The keys of every element of that type whose key starts with the prefix.
export async function keysOf(ui: Pick<Mounted, 'findAll'>, type: 'Client' | 'Button' | 'Box', prefix: string): Promise<string[]> {
  return (await ui.findAll({ type } as never)).map(found => found.key ?? '').filter(key => key.startsWith(prefix))
}
