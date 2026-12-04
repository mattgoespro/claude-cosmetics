export type Press = 'add' | 'reset'

declare module 'claude-code' {
  interface PluginState {
    'kit-counter': {
      count: number
      // A Client failed this session: every surface draws engine Buttons until the next one.
      isClientDown: boolean
    }
  }
}
