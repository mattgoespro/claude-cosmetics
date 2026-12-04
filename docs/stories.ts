// Every demo on the site: which story file draws it, on which surface, in a pane of what size.
// scripts/preview.ts reads `previews` and `hooksDir`; build.ts reads `STORIES` for the code tabs.
import { ButtonCheckbox } from './stories/button-checkbox'
import { ButtonDemo } from './stories/button-demo'
import { ButtonIcon } from './stories/button-icon'
import { ButtonTones } from './stories/button-tones'
import { Checklist } from './stories/block-checklist'
import { Counter } from './stories/block-counter'
import { FitMono } from './stories/fit-mono'
import { FitSegoe } from './stories/fit-segoe'
import { PaletteApp } from './stories/palette-app'
import { PaletteDark } from './stories/palette-dark'
import { SvgDemo } from './stories/svg-demo'
import { SvgFonts } from './stories/svg-fonts'
import { SvgInk } from './stories/svg-ink'
import { Narrow, Wide } from './stories/units-ruler'
import { ClientsDown, Desktop, Terminal } from './stories/variants'

type Surface = 'desktop' | 'terminal'
export type Story = { id: string; file: string; surface: Surface; bodyColumns: number; bodyRows: number; render: (table: never) => unknown }

const s = (id: string, file: string, render: Story['render'], bodyColumns: number, bodyRows: number, surface: Surface = 'desktop'): Story => ({ id, file, surface, bodyColumns, bodyRows, render })

export const STORIES: Story[] = [
  s('button-demo', 'button-demo.tsx', ButtonDemo, 44, 3),
  s('button-tones', 'button-tones.tsx', ButtonTones, 50, 3),
  s('button-icon', 'button-icon.tsx', ButtonIcon, 44, 3),
  s('button-checkbox', 'button-checkbox.tsx', ButtonCheckbox, 48, 6),
  s('svg-demo', 'svg-demo.tsx', SvgDemo, 48, 5),
  s('svg-ink', 'svg-ink.tsx', SvgInk, 48, 7),
  s('svg-fonts', 'svg-fonts.tsx', SvgFonts, 48, 7),
  s('palette-app', 'palette-app.tsx', PaletteApp, 50, 6),
  s('palette-dark', 'palette-dark.tsx', PaletteDark, 52, 12),
  s('fit-segoe', 'fit-segoe.tsx', FitSegoe, 60, 8),
  s('fit-mono', 'fit-mono.tsx', FitMono, 60, 6),
  s('variant-desktop', 'variants.tsx', Desktop, 46, 6),
  s('variant-terminal', 'variants.tsx', Terminal, 46, 5, 'terminal'),
  s('variant-down', 'variants.tsx', ClientsDown, 46, 5),
  s('units-narrow', 'units-ruler.tsx', Narrow, 40, 4),
  s('units-wide', 'units-ruler.tsx', Wide, 70, 4),
  s('block-counter', 'block-counter.tsx', Counter, 50, 7),
  s('block-checklist', 'block-checklist.tsx', Checklist, 50, 13),
]

// Client modules (`./overlay.ts`) resolve from the kit folder, where drawn.tsx finds them.
export const hooksDir = '../kit'

export const previews = STORIES.map(story => ({
  name: story.id,
  surface: story.surface,
  bodyColumns: story.bodyColumns,
  bodyRows: story.bodyRows,
  render: (table: Record<string, unknown>) => story.render(table as never),
}))
