# DESIGN.md — ProjectHub Design System (Operate Mode)

## Aesthetic Direction
- **Mode:** Operate — offline desktop workbench for software engineers. Earned familiarity, tight precision, zero ornament.
- **Surface Hierarchy (3 neutral layers):**
  1. **Sidebar / Chrome (`--sidebar`)**: slightly cooler/deeper neutral framing navigation and workspace utilities.
  2. **Canvas (`--background`)**: primary reading and working ground.
  3. **Elevated Surface (`--card` / `--popover`)**: tables, strips, dialogs, Radix portals — elevation declared once via `1px` border (`border-border`), soft offset shadow reserved for floating overlays only.

## Strict Anti-Slop Rules (`impeccable` craft-floor)
- Zero decorative gradients, zero frosted-glass blur as decoration, zero nested card-in-card stacks.
- Zero one-sided accent bars (`border-l-2` on cards/rows) — use leading icons (`CornerDownRight`), subtle surface tints, or typographic weight.
- Zero generic 6-card KPI grids — use a single unified horizontal metrics bar separated by `1px` hairlines.
- Zero unstyled native `<select>` dropdowns — every dropdown uses portal-rendered `@radix-ui/react-select` or `@radix-ui/react-dropdown-menu`.
- Theme all browser surfaces: custom slim scrollbars, `::selection`, `caret-color`, focus-visible rings, and `tabular-nums`.

## Typography & Spacing
- Single clean sans family (`Inter`, `Segoe UI`, `system-ui`), fixed rem scale (12 / 13 / 14 / 16 / 18px), tight tracking (`-0.015em` to `-0.02em`).
- Monospace (`JetBrains Mono`, `Cascadia Code`, `Consolas`) reserved strictly for real data: `PRJ-001` codes, file paths, dates, and percentages (`tabular-nums`).
- Strict 4px / 8px spacing grid.
