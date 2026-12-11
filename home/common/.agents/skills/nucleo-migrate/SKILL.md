---
name: nucleo-migrate
description: >-
  Migrate a React project off the deprecated Nucleo React npm packages
  (nucleo-core-fill-24, nucleo-ui-outline-18, nucleo-sharp, nucleo-glass,
  nucleo-*-essential, and the other family packages) onto the AI integration
  components. Use when the user asks to migrate, or when icon work touches a
  file that still imports those packages — ask before rewriting. Do not migrate
  on sight.
---

# Migrate off the Nucleo React packages

The old packages are npm modules (`npm install nucleo-core-fill-24`, and the other names below). The replacement is a React component copied into the project from the AI integration (`npx @nucleoicons/skills setup`). Follow **nucleo-icons** to fetch the icon and **nucleo-customize** for color, stroke, corners, and duo opacity.

This skill applies only when the skills install `target` is `react`. If it is `vue` or `vanilla`, say the old packages are React-only and ask which target to migrate to. Do not rewrite into Vue or SVG unless they choose that.

## When to migrate

- **The user asks** to migrate, leave the React packages, or switch to the AI integration. Migrate the files they named. If they mean the whole project, migrate every old import.
- **They did not ask**, but the file you are editing still imports one of these packages while you add or change a Nucleo icon. Ask once whether to migrate that file or leave the old import. If they say no, keep the old import.

Do not mention migration on unrelated work just because `package.json` lists a Nucleo package. Do not rewrite imports before they agree.

If `nucleo_list_families` is unavailable, the skills packages are not installed. Tell them to run `npx @nucleoicons/skills setup --target react` first. Do not invent icon components.

## Recognize an old import

Any import from a package named `nucleo-…`, including the public `*-essential` previews. Strip `-essential` before reading family, fill, and size. These are not the AI integration.

| Package                              | Family         | Fill                 | Size |
| ------------------------------------ | -------------- | -------------------- | ---- |
| `nucleo-core-fill-24` / `outline-24` | `core`         | glyph / outline      | 24px |
| `nucleo-core-fill-32` / `outline-32` | `core`         | glyph / outline      | 32px |
| `nucleo-core-fill-48` / `outline-48` | `core`         | glyph / outline      | 48px |
| `nucleo-ui-fill-12` / `outline-12`   | `ui`           | glyph / outline      | 12px |
| `nucleo-ui-fill-18` / `outline-18`   | `ui`           | glyph / outline      | 18px |
| `nucleo-ui-fill-duo-18`              | `ui`           | glyph-duo            | 18px |
| `nucleo-ui-outline-duo-18`           | `ui`           | outline-duo          | 18px |
| `nucleo-sharp`                       | `sharp`        | outline              | 24px |
| `nucleo-pixel`                       | `pixel`        | outline              | 24px |
| `nucleo-micro-bold`                  | `micro`        | glyph                | 20px |
| `nucleo-glass`                       | `glass`        | (the glass icon)     | 24px |
| `nucleo-arcade`                      | `arcade`       | (the arcade icon)    | 30px |
| `nucleo-isometric`                   | `isometric`    | (the isometric icon) | 24px |
| `nucleo-flags`                       | `flags`        | (the flag)           | 32px |
| `nucleo-social-media`                | `social-media` | glyph                | 32px |
| `nucleo-credit-cards`                | `credit-cards` | (the card mark)      | 32px |

On the old packages, “fill” means glyph. `micro-bold` is the `micro` family.

## Find the same icon

Old components are named `Icon` + PascalCase label, plus a style suffix when the package name includes fill and size.

| Old import                                                      | Look up                                                  |
| --------------------------------------------------------------- | -------------------------------------------------------- |
| `IconAccessibilityFill48` from `nucleo-core-fill-48`            | `core`, label `accessibility`, fill `glyph`, size `48px` |
| `IconAccessibilityOutline18` from `nucleo-ui-outline-18`        | `ui`, `accessibility`, `outline`, `18px`                 |
| `IconAccessibilityFillDuo18` from `nucleo-ui-fill-duo-18`       | `ui`, `accessibility`, `glyph-duo`, `18px`               |
| `IconAccessibilityOutlineDuo18` from `nucleo-ui-outline-duo-18` | `ui`, `accessibility`, `outline-duo`, `18px`             |
| `IconKey` from `nucleo-sharp`                                   | `sharp`, `key`, `outline`, `24px`                        |
| `IconKey` from `nucleo-pixel`                                   | `pixel`, `key`, `outline`, `24px`                        |
| `IconAccessibility` from `nucleo-micro-bold`                    | `micro`, `accessibility`, `glyph`, `20px`                |
| `IconAppStack` from `nucleo-glass`                              | `glass`, label `app-stack`                               |
| `IconFloppyDisk` from `nucleo-arcade`                           | `arcade`, `floppy-disk`                                  |
| `IconLaptop` from `nucleo-isometric`                            | `isometric`, `laptop`                                    |
| `IconItaly` from `nucleo-flags`                                 | `flags`, `italy`                                         |
| `IconPatreon` from `nucleo-social-media`                        | `social-media`, `patreon`                                |
| `IconAlipay` from `nucleo-credit-cards`                         | `credit-cards`, `alipay`                                 |

Turn the PascalCase label into a kebab-case Nucleo label (`AppStack` → `app-stack`). Drop a trailing `FillDuo`, `OutlineDuo`, `Fill`, or `Outline` plus the pixel size when the package already encodes them.

Call `nucleo_get_icon` with that family and label (and fill / size when the table has them). Use the returned `component`. Do not keep the `Icon…` name. Copy the `.tsx` into the project and import it from that project path, the same way **nucleo-icons** inserts a React icon. Never import from `~/.nucleo/skills`.

If the label is not in the installed family, say so and leave that import unchanged.

The new component name looks like `AccessibilityGlyph48`, `AccessibilityOutline18`, `KeyOutline24`, `AccessibilityGlyph20`.

## Keep the props

Copy the JSX props onto the new component, with these changes:

| Old                                                                                                                                               | New                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `size={32}`                                                                                                                                       | `width={32} height={32}` — the AI components have no `size` prop    |
| `className` (including `size-8`, `text-[blue]`, and `**:data-[color="color-2"]:…`)                                                                | same `className`                                                    |
| `strokeWidth`, `corners`                                                                                                                          | same props. Outline core, outline / outline-duo ui, and arcade only |
| `style` CSS variables on glass (`--nc-gradient-*`, `--nc-light`) and arcade (`--nc-arcade-color-1`, `--nc-arcade-color-2`, `--nc-arcade-color-3`) | same `style`                                                        |
| `uniqueId` on glass                                                                                                                               | same prop                                                           |
| `title`, `aria-label`, `aria-hidden`                                                                                                              | same props                                                          |

Isometric is the exception. The old package recolored with `className` text color and `data-color="color-2"`. The AI isometric icons use `--nc-isometric-color-1` and `--nc-isometric-color-2` (**nucleo-customize**). Map a primary text color to color 1 and a `color-2` color to color 2. Leave size and other `className` utilities in place.

Do not add duo opacity unless the old usage set an opacity. If it did, follow **nucleo-customize** (`duoOpacity` for outline-duo, `duoOpacityHigh` / `duoOpacityLow` for glyph-duo).

## After the imports are gone

When the user asked to migrate the project, and no file still imports a given `nucleo-…` package, remove that dependency from `package.json`. Tell them `NUCLEO_LICENSE_KEY` is only needed for those old installs.

When they only agreed to one file, leave `package.json` alone until every import of that package is gone.
