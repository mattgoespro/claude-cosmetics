---
name: claude-cosmetics
description: Copyable UI pieces and a PNG preview for Claude Code mods. Use when building or restyling a mod's pane, band or footer control, when a mod needs a styled look on the desktop app, or to see what a mod's UI looks like.
---

# claude-cosmetics

Source files you copy into a mod's `hooks/` folder, the rules the engine enforces on what they draw, and a preview that renders the mod's UI to PNG so you can look at it. Use it alongside `plugin-authoring`, which covers events, state and loading. Run every step below in order. A step is done when its check holds.

`example/` (in the claude-cosmetics package or repository) is a complete mod built with the kit (a counter pane). Read its `hooks/register.tsx` and `hooks/view.tsx` before writing your own: they show every rule below in working code.

## Steps

1. **Copy the kit files the mod needs** into the mod's `hooks/`, unchanged: `npx claude-cosmetics add drawn svg --dir <mod>/hooks` (it also copies the kit files those import). Each keeps its version header.

   | File | For |
   | --- | --- |
   | `drawn.tsx` + `overlay.ts` | Styled controls on desktop (`drawnButton`), the surface variant (`variantOf`, `drawnOf`). Always copy both together. |
   | `svg.ts` | Building drawings: `svgOf`, `text`, the two palettes, the font stacks. |
   | `measure.ts` | Fitting text to a width: `fitMono`, `fitSegoe`, `segoeWidth`, ink centring. |
   | `units.ts` | Turning the pane's cells and lines into pixels. |
   | `testing.ts` | Test helpers: `click` an overlay, `alts`, `isDrawn`, `keysOf`. |

   Done when every kit file the mod imports sits in `hooks/` beside the file that imports it.

2. **Make the view a pure function.** Export the pane from `view.tsx` as a function of its props, not inline in a `ui.render` handler. `register.tsx` reads state and passes plain values: the table from `$.ui.resolve(e)`, the variant, the data, `bodyColumns`, and callbacks. The view reads nothing from `$`. Done when the view module imports nothing at runtime from `'claude-code'` (type imports are fine): the preview runs it outside the engine, and cannot load a view that needs `atom`, `read` or `on`.

3. **Wire the three surface variants** as `example/hooks/register.tsx` does:
   - `variantOf({ surface, isClientDown })` picks `drawn` (desktop), `client` (terminal) or `button` (everything else). `drawnOf` returns nothing for `client` and `button`, so both take the view's engine-element branch: Buttons with a `hotkey`, as `example/` does. `client` only permits the mod's own Client modules where no engine element fits (workspace-scripts draws its tabs that way). A mod with none needs no separate terminal branch.
   - A `ui.fault` hook sets `isClientDown`, so a failing Client drops the mod to engine Buttons for the rest of the session. `session.start` clears it.
   - A `ui.message` hook acts only when `e.module` is `'hooks/overlay.ts'` and the posted data names something the mod draws.

   Done when the `button` branch draws every control the `drawn` branch does.

4. **Draw**, following the rules below. Done when `claude plugin validate <mod>` passes and the type-check is clean. Use the plugin-authoring tsconfig recipe unchanged: kit files import without file extensions, so it needs no extra flags.

5. **Test** on both `desktop` and `terminal` with `claude plugin test <mod>`. Press drawn controls with `click(ui, clientKey)` and engine Buttons with `ui.press({ key })`. `click` also presses a control that removes itself, such as a delete. Done when every control is pressed on both surfaces in some test.

6. **Preview and look.** Write `<mod>/preview.tsx` exporting `hooksDir` and `previews`; `example/preview.tsx` is the template. Give it sample data for the states that matter: empty, busy, error, long names. Run:

   ```
   npx claude-cosmetics preview <mod>/preview.tsx --out <dir> [--theme light]
   ```

   Read every PNG it prints, in both themes. Done when you have looked at each one and fixed anything clipped, overlapping, unreadable or touching where it should have space. This step catches what tests cannot: in its first run it found the status bar's name running into its path. Spacing is approximate, so judge proportions, legibility and collisions, not exact pixels.

## Rules the engine enforces

- **The desktop draws every `Button` as its own native button**, whatever its props. For a control with your own look, use `drawnButton`: a picture, its lit twin shown on hover, and an invisible overlay Client that takes the press. Text has the same limit: a mod cannot pick its font, so styled text is drawn in an Svg.
- **A Client's `module` is a string literal**, relative to the file that draws it. The engine reads it from source before running anything, so a variable path is refused at load. `drawn.tsx` names `./overlay.ts`: keep the two in one folder.
- **A `Button` with `hover` needs a keyed `Box` around it.** That Box is what the pointer hovers. Give every Button in a list its own `key`.
- **A Box's `backgroundColor` cannot follow the app theme.** Drawings on the pane's own background use the `app` palette, which follows light and dark. Inside a filled Box, use the `dark` palette and keep that whole region dark.
- **Only a pane's body scrolls.** For a log, hold it to the bottom of a clipped Box (`justifyContent="flex-end"`, `overflow="hidden"`, its drawing in a `flexShrink={0}` Box), so the oldest lines are the ones cut. Show the whole of it in a second pane opened with `$.ui.open`.
- **An Svg's source is capped at 131,072 characters.** Split long content into several drawings of about 150 lines each.
- **A drawing wider than its slot is scaled down**, text and all. Size drawings from `innerWidthPx(paneWidthPx(bodyColumns))`, which errs narrow.
- **The view is a pure function of its props.** Not a rule the engine checks, but the preview needs it, and tests read more simply with it.
- **The `types` contract exports only types**, and declares each state key inline under `interface PluginState { '<mod>': { key: Type } }`. `validate` reads that shape as written.
- **Overlay posts come from drawing code.** Check each against what the mod draws before acting, as `messageOf` does in workspace-scripts and `pressOf` in the example.
- **On the terminal, `plain` with `hotkey`** draws `1: label` and the digit presses it while the pane has focus. Hotkeys are one character.

## Keeping the kit current

`units.ts` holds pixel sizes measured in the desktop app on Windows. If drawings come out scaled or misaligned on another platform or build, measure again with a drawn ruler and a screenshot, and send the new sizes upstream as an issue or pull request, then update the mod's copy.

When the engine build changes, run `claude plugin test` and `claude plugin validate` on `example/` first. A failure there means the kit needs updating, not just the new mod. When you change a kit file in the repository, copy it into `example/hooks/` too, so the example keeps running the kit as shipped.
