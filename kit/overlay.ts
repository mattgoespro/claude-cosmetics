// claude-cosmetics 0.2.0 · tested on Claude Code 2.1.326 and 2.1.334 · added by npx claude-cosmetics add · source: kit/overlay.ts
import type { ClientModule, JsonValue } from 'claude-code'

export type OverlayProps = { readonly message: JsonValue }

/**
 * Laid over a drawing (drawn.tsx), it draws nothing visible and posts its message on a left
 * press, or Enter or Space while focused; the hooks module acts on it in `ui.message`. It fills the
 * drawing to the pixel: sized in whole cells it would leave the drawing's right and bottom edges
 * dead, and all of it before the first layout, when its cells are 0.
 */
export const Overlay: ClientModule<OverlayProps, true> = (props, surface) => {
  const { Box } = surface.elements
  if (surface.state === undefined) {
    surface.setState(true)
  }

  // Set on every call, so the listener posts the props this call was handed.
  surface.onPointer(event => {
    if (event.type === 'down' && event.button === 'left') {
      surface.post(props.message)
    }
  })
  surface.onKey(event => {
    if (event.key === 'return' || event.key === ' ') {
      surface.post(props.message)
    }
  })
  return Box({ width: '100%', height: '100%' })
}

// The engine draws a Client module's default export.
export default Overlay
