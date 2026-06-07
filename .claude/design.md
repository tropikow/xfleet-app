# xFleet — Design Guide

This document is the source of truth for UI/UX work on **xFleet**. Read it before
writing any component, page, or style. It defines the product's visual language,
information architecture, and interaction patterns. When a request conflicts with
this guide, surface the conflict instead of silently diverging.

---

## 1. What xFleet is (and what it is not)

xFleet is **operational logistics software** for people and companies that own or
lease out fleets — rental cars for trips, taxi fleets, bus fleets, truck/cargo
fleets, and similar. The operator registers each vehicle and tracks the contract
under which it is leased: who manages the vehicle, who drives it, the lessee
(an individual or a company moving cargo, valuables, or passengers), the contract
start and end dates, plates, cost, cost recurrence and frequency, and the vehicle
status (available / unavailable).

The product's primary job is to let an operator **see the raw state of their
operation at a glance** and drill into any single unit. It is a back-office tool
for control of operational logistics, not an analytics product.

**Design consequences — internalize these:**

- This is **not a dashboard**. Do not build KPI cards, stat counters, charts,
  graphs, or data-visualization widgets. The operator does not want aggregated
  statistics; they want the operation in its raw form.
- Do **not** default to dense data-grid/spreadsheet tables as the primary surface.
  The core surface is a **scannable list of vehicles** whose first signal is
  status (occupied vs. available), from which the user opens a **profile**
  (vehicle profile, driver/manager profile, or lessee/client profile).
- Favor **clarity and operational legibility** over visual density. Every screen
  should answer one operational question immediately.

---

## 2. Design philosophy — Apple-inspired

The aesthetic target is Apple's design language: **clarity, deference, and depth**.

- **Clarity.** Content is the interface. Typography, generous whitespace, and
  precise alignment carry the design — not decoration. Text must be legible at
  every size; never sacrifice legibility for style.
- **Deference.** The UI gets out of the way. Chrome is minimal; color and motion
  are used sparingly and purposefully. Crisp, restrained surfaces let the fleet
  data be the focus.
- **Depth.** Subtle, realistic layering (soft shadows, light translucency,
  considered z-order) communicates hierarchy and gives the interface life without
  visual noise.

Practical defaults: lots of whitespace, a single accent color used sparingly,
soft and subtle shadows rather than hard borders, restraint over ornamentation.

---

## 3. Color system

Use these tokens exactly. Do **not** introduce new brand colors without updating
this guide. Define them once (see §8) and reference the tokens — never hardcode
raw hex inside components.

| Token              | Hex       | Role |
|--------------------|-----------|------|
| **Pure White**     | `#FFFFFF` | Page backgrounds, cards, and wide whitespace. Conveys cleanliness and modernity. |
| **Athens Gray**    | `#F5F5F7` | Off-white used for section backgrounds and subtle dividers/borders, giving gentle contrast against pure white. |
| **Shark**          | `#1D1D1F` | Primary text and titles. A deep near-black — softer and more comfortable to read than pure black. |
| **Space Gray**     | `#555555` | Subtitles, dates, legal/secondary text, and secondary icons. |
| **Scientific Blue**| `#0066CC` | The single brand accent. Interactive links, primary call-to-action buttons, and the brand mark in navigation. Use it **exclusively** for interactive/brand intent. |

### Color rules

- **Never use pure black (`#000000`) for text.** Use Shark (`#1D1D1F`).
- **Scientific Blue is reserved for interactivity and brand.** If an element is
  blue, it must be clickable, a primary action, or the brand mark. Do not use blue
  decoratively.
- **Backgrounds alternate White and Athens Gray.** Use Athens Gray to separate
  sections or to seat cards on a page; keep cards themselves White.
- **Borders are subtle.** Prefer a 1px Athens Gray (or a lighter derived gray)
  hairline, or a soft shadow, over heavy dark borders.

### Status semantics (operational, not decorative)

Vehicle status is core information and needs its own restrained palette. Status
color is **functional**, not part of the brand accent system:

- **Available** → a calm, positive green (e.g. `#1D8A4B` family) on a light tint.
- **Unavailable / Occupied** → a muted warm tone (amber/red family, e.g.
  `#B25000` / `#C0392B`) on a light tint.

Keep status indicators small and legible (a pill/badge with a dot + label). Always
pair color with a **text label** — never rely on color alone (accessibility).

---

## 4. Typography

- **Font family.** Prefer the system UI font stack (San Francisco on Apple
  platforms) for the native Apple feel:
  `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`.
  If a custom font is later adopted, it must remain a clean grotesque sans-serif.
- **Hierarchy through weight and size, not color.** Titles in Shark, heavier
  weight; secondary metadata in Space Gray, regular weight.
- **Scale (suggested).** Page title ~28–34px / semibold; section heading
  ~20–22px / semibold; body ~15–17px / regular; metadata/caption ~13px / regular.
- **Line length & spacing.** Comfortable line-height (~1.4–1.6 for body). Don't
  let lines run too long; generous spacing is part of the aesthetic.
- **Numbers.** Costs, dates, and plates are scanned, not read. Use tabular/lining
  figures where available so columns of numbers align.

---

## 5. Layout & spacing

- **Whitespace is a feature.** Be generous with padding and margins. Crowded
  screens are off-brand.
- **Spacing scale.** Use a consistent 4/8px-based scale (4, 8, 12, 16, 24, 32,
  48, 64). Don't invent arbitrary spacing values.
- **Corner radius.** Soft, consistent rounding (cards ~12–16px, buttons/inputs
  ~8–10px, pills fully rounded). Keep radii consistent across the app.
- **Elevation.** Use soft, low-opacity shadows for depth
  (e.g. `0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)`), not hard
  borders. Reserve stronger elevation for transient surfaces (modals, popovers).
- **Grid & alignment.** Align to a consistent content max-width with comfortable
  side gutters. Everything aligns to the grid; nothing floats arbitrarily.
- **Responsive.** Design for desktop back-office first (the operator's primary
  context), but keep layouts fluid and usable down to tablet/mobile widths.

---

## 6. Core surfaces & components

Build these as the product's backbone. Keep them consistent.

### 6.1 Fleet list (primary surface)
The landing surface after login. A **scannable list of vehicles** optimized for
the question "what's occupied and what's free?".

- Each row/card shows, at minimum: vehicle identity (plate + make/model),
  **status badge**, current lessee/manager, and contract end date.
- Status is the **most prominent** secondary signal — instantly distinguishable.
- Support quick filtering by status and search by plate/lessee. Filtering is a
  utility, not a chart.
- Rows are tappable and open the vehicle profile.

### 6.2 Vehicle profile
A focused detail view for one vehicle: identity and plates, current status,
the active contract (start/end, lessee, manager, driver, cost + recurrence +
frequency), and contract history. Organize as calm, well-spaced sections — not a
wall of fields. Group related facts on White cards seated on Athens Gray.

### 6.3 Profiles: manager, driver, lessee/client
Reusable "profile" pattern showing the person or company and their relationship to
vehicles/contracts. A lessee may be a company (cargo, valuables, or passenger
transport); show company identity clearly and the vehicles currently contracted to
them.

### 6.4 Contract editor
Forms for creating/adjusting contracts (dates, parties, cost, recurrence,
frequency, status). Clean, single-column, well-labeled forms with clear primary
(Scientific Blue) and secondary actions. Validate inline; explain errors in
plain language.

### 6.5 Reports
Operational reports the operator requests — **operational, not analytical**.
Present them as legible, exportable lists/records of operations (e.g. active
contracts, expiring contracts, cost records), not as charts or BI dashboards.

### 6.6 Settings & access control
Configuration for contract defaults and **who can access the operator's
information** (roles/permissions). Treat access-control UI as first-class: it is
a core part of helping the operator control their operational logistics. See
`.claude/security.md` for the authorization model this UI exposes.

### 6.7 Shared components
- **Buttons.** Primary = solid Scientific Blue, White text. Secondary = White/
  Athens Gray with Shark text and a hairline border. Tertiary = text-only in
  Scientific Blue. Generous tap targets.
- **Inputs.** White field, hairline border, Athens Gray focus ring transitioning
  to Scientific Blue on focus. Labels in Space Gray, values in Shark.
- **Status badge.** Dot + label pill; functional status colors from §3.
- **Cards.** White surface, soft shadow, 12–16px radius, generous internal
  padding.

---

## 7. Interaction & motion

- **Subtle, purposeful motion.** Short, eased transitions (≈150–250ms) for hover,
  focus, and surface entry/exit. Motion clarifies state change; it never
  decorates. Respect `prefers-reduced-motion`.
- **Immediate feedback.** Every action confirms (hover, active, loading, success,
  error states). Never leave the operator guessing whether an action registered.
- **Forgiving.** Confirm destructive actions (ending/deleting a contract). Prefer
  undo over interruptive dialogs where feasible.

---

## 8. Implementation notes (this codebase)

- Stack: **Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + TypeScript**.
- Tailwind v4 is configured via CSS (`app/globals.css`) using `@import "tailwindcss"`
  and the `@theme` block — **not** a `tailwind.config.js`. Define the color and
  spacing tokens there as CSS custom properties / `@theme` entries and consume them
  through Tailwind utilities. Example intent:

  ```css
  @theme inline {
    --color-surface: #ffffff;       /* Pure White  */
    --color-muted-surface: #f5f5f7; /* Athens Gray */
    --color-ink: #1d1d1f;           /* Shark       */
    --color-ink-secondary: #555555; /* Space Gray  */
    --color-accent: #0066cc;        /* Scientific Blue */
  }
  ```

- **Do not hardcode hex values in components.** Reference the tokens above so the
  palette stays centralized and changeable in one place.
- **Reuse before you create.** Check for an existing component/pattern before
  adding a new one. Consistency is the point.
- **Per `AGENTS.md`, this is a modified Next.js** — read the relevant guide in
  `node_modules/next/dist/docs/` before writing framework code, and heed
  deprecation notices.

---

## 9. Quick checklist before shipping UI

- [ ] No dashboards, charts, KPI cards, or stat widgets.
- [ ] Primary surface stays a scannable list → profile drill-down.
- [ ] Colors come from the §3 tokens; no pure black text; blue only for
      interactive/brand.
- [ ] Status is shown with color **and** a text label.
- [ ] Generous whitespace; soft shadows over hard borders; consistent radii.
- [ ] System font stack; hierarchy via weight/size, not color.
- [ ] Motion is subtle and respects `prefers-reduced-motion`.
- [ ] Tokens centralized in `@theme`; nothing hardcoded in components.
