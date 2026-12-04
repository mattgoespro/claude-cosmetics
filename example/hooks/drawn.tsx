// claude-cosmetics 0.2.0 · tested on Claude Code 2.1.326 and 2.1.334 · added by npx claude-cosmetics add · source: kit/drawn.tsx
import type { Elements, EngineInterface, JsonValue, RenderElement } from 'claude-code'

import type { Drawing } from './svg'

export type Table = ReturnType<EngineInterface['ui']['resolve']>
export type DrawnTable = Elements['desktop']

/**
 * How a surface draws the mod: `drawn` (desktop: Svg pictures with an overlay Client taking the
 * press), `client` (terminal), `button` (every other surface, and any surface once a Client has
 * failed this session). `drawnOf` returns nothing for `client` and `button`: both draw with the
 * engine's own elements. `client` only adds leave to use the mod's own Client modules where the
 * engine has nothing that fits (workspace-scripts' tabs); a mod with none draws it as `button`.
 */
export type Variant = 'drawn' | 'client' | 'button'

export function variantOf({ surface, isClientDown }: { readonly surface: string; readonly isClientDown: boolean }): Variant {
  if (isClientDown) {
    return 'button'
  }
  switch (surface) {
    case 'desktop':
      return 'drawn'
    case 'terminal':
      return 'client'
    default:
      return 'button'
  }
}

// The table narrowed to the desktop's, when this drawing is the drawn variant.
export function drawnOf(table: Table, variant: Variant): DrawnTable | undefined {
  if (variant !== 'drawn' || !('Svg' in table) || !('Client' in table)) {
    return undefined
  }
  return table
}

export function svg(drawn: Pick<DrawnTable, 'Svg'>, drawing: Drawing, alt: string): RenderElement {
  return <drawn.Svg source={drawing.source} alt={alt} width={drawing.widthPx} height={drawing.heightPx} />
}

export type DrawnButtonProps = {
  // The Box's key. Leave it out when a keyed parent holds several pieces that light together.
  readonly key?: string
  // The overlay Client's key: what a test clicks, and unique among the drawing's Clients.
  readonly clientKey: string
  readonly drawing: Drawing
  // The same picture lit, shown while the pointer is over it.
  readonly litDrawing: Drawing
  // What a reader that cannot see the picture hears; tests match on it too.
  readonly alt: string
  // Posted to the hooks module's `ui.message` on a press. Check it there before acting.
  readonly message: JsonValue
}

/**
 * A styled control on the desktop, which draws every `Button` as its own native button: a picture,
 * its lit twin under the pointer, and an invisible Client over both that takes the press.
 * `./overlay.ts` is read relative to this file, so overlay.ts sits beside it.
 */
export function drawnButton(drawn: DrawnTable, button: DrawnButtonProps): RenderElement {
  const scope = button.key === undefined ? {} : { key: button.key }
  return (
    <drawn.Box {...scope} position="relative" flexShrink={0}>
      {svg(drawn, button.drawing, button.alt)}
      <drawn.Box position="absolute" top={0} left={0} display="none" hover={{ display: 'flex' }}>
        {svg(drawn, button.litDrawing, button.alt)}
      </drawn.Box>
      <drawn.Box position="absolute" top={0} left={0} right={0} bottom={0}>
        <drawn.Client key={button.clientKey} module="./overlay.ts" width="100%" height="100%" props={{ message: button.message }} />
      </drawn.Box>
    </drawn.Box>
  )
}
