# DESIGN.md — ProjectHub "Warm Studio Workbench"

## Visual World & Signature Identity
- **Concept:** Tactile developer studio workbench — warm alabaster paper canvas framed by a deep espresso architectural navigation rail, anchored by **Persimmon Terracotta** (action), **Emerald Teal** (progress & completion), **Warm Marigold** (Next Step focus & attention), and **Deep Plum** (IDE/tool launches).
- **Why not blue-on-white:** Generic enterprise blue blends into every boilerplate SaaS app. Warm paper + dark espresso chrome + multi-hue semantic color coding gives ProjectHub instant personal-tool character while keeping WCAG AA contrast (`>= 4.5:1`).

## Color Roles
| Role | Light Mode | Dark Mode | Purpose |
| --- | --- | --- | --- |
| Rail (`--rail`) | `#1C1917` Espresso Ink | `#0D0C0B` Obsidian | Permanent high-contrast navigation anchor |
| Canvas (`--background`) | `#FAF8F4` Warm Alabaster | `#141210` Charcoal Espresso | Primary reading & working ground |
| Surface (`--card`) | `#FFFFFF` Warm White | `#1D1A17` Elevated Slate | Tables, panels, cards, Radix portals |
| Action (`--primary`) | `#E05A2B` Terracotta | `#F26B3A` Tangerine | Primary CTA, active nav indicator, key actions |
| Progress (`--teal`) | `#0F8B7D` Emerald Teal | `#2DD4BF` Mint Teal | Progress bars, completed metrics, ready launchers |
| Focus (`--warning`) | `#D97706` Marigold | `#FBBF24` Warm Gold | Next Step highlight chip, stale warnings |
| Launch (`--plum`) | `#7C3AED` Studio Plum | `#A78BFA` Soft Violet | Tech tags & IDE launcher accents |
| Danger (`--destructive`) | `#DC2626` Crimson | `#F87171` Coral Red | WIP exceeded, overdue deadlines, hard delete |

## Layout & Control Ergonomics
- **Slim Dark Icon Rail (68px)** on the left + **Top Workspace Bar** with instant search and tactile terracotta CTA (`Ctrl N`).
- **Joined Split-Button Group** for Quick Open (`Thư mục | IDE ▾`) instead of scattered buttons.
- **Horizontal Status Pill Bar** on Projects page for 1-click status filtering with live counts.
- **Zero Slop:** No native `<select>` (all Radix portals), no `border-l-2` bars, no generic 6-card KPI boxes, themed slim scrollbars & selection.
