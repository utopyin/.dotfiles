# Nucleo Icons (Raycast)

Local Raycast extension that browses the Nucleo install at `~/.nucleo/skills`
(the same catalog the `nucleo-icons` MCP server reads). Icons are never copied
into this repo; the extension reads `{family}/icons.json` at runtime.

## Use

- Search by label, tag, or set. Tokens filter instead of matching text:
  family (`core`, `ui`, `sharp`…), fill (`outline`, `glyph`, `outline-duo`,
  `glyph-duo`, `colored`; `filled`/`solid` → `glyph`), size (`24`, `18px`).
- The dropdown narrows to one family.
- Actions: Copy SVG, Paste SVG, Copy React Component (`⌘⇧C`), Copy SVG File
  (`⌘⇧F`, for dropping into Figma), Show Details (`⌘D`), Copy Component Name
  (`⌘.`), Copy Label (`⌘⇧L`), Show Component in Finder (`⌘⇧O`).
- Preferences: Nucleo root, which action Enter runs, grid columns.

## Develop

```sh
cd raycast/nucleo-icons
npm install
npm run dev      # imports into Raycast and watches; the extension stays after you stop it
npm run build
npx ray lint     # ignore the "Invalid author" error; it only matters for the Store
```
