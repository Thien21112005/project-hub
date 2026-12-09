# DESIGN.md — ProjectHub Design System

## Aesthetic Direction
- **Identity:** Precision offline desktop workbench for software engineers (Linear / Raycast / Geist density).
- **Anti-AI-Slop Rules:**
  - Zero decorative purple/pink gradients, zero frosted-glass blur over busy backgrounds, zero nested card-inside-card stacks.
  - Visual hierarchy relies on crisp `1px` borders, neutral surface contrast, typographic weight, `tabular-nums`, and a single primary blue accent.
  - **Next Step (`nextStep`)** is the primary focal point on both Dashboard rows and Project views.

## Tokens & Surfaces
- **Light Mode:** Neutral off-white canvas (`#FCFCFD`), pure white surface (`#FFFFFF`), `1px` cool gray border, primary cobalt `#155EEF`, WCAG AA contrast (`>= 4.5:1`).
- **Dark Mode:** Deep slate-ink canvas (`#111318`), elevated surface (`#181B22`), subtle `1px` hairline border, bright cobalt `#3B82F6`.
- **Spacing Scale:** Strict 4px / 8px grid (`p-4`, `p-6`, `gap-2`, `gap-4`).
- **Typography:**
  - UI Sans: `Inter`, `Segoe UI`, `system-ui`
  - Technical Mono: `JetBrains Mono`, `Cascadia Code`, `Consolas` for `PRJ-001`, paths, percentages (`tabular-nums`).

## Motion & Accessibility (`emil-design-eng` + WCAG 2.2 AA)
- Micro-interactions: `150ms–200ms` ease-out; slide-over detail sheet uses damped spring (`stiffness: 420, damping: 36`) and disables motion when `prefers-reduced-motion` is active.
- Every icon-only button has an explicit `aria-label` and tooltip.
- Keyboard shortcuts: `Ctrl+N` (New Project), `Esc` (Close Dialog/Sheet), full tab-order & focus-visible rings.

