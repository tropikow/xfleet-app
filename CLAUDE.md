@AGENTS.md

# xFleet — Project Context

## What this is
**xFleet** is operational logistics software for people and companies that own or
lease out fleets — rental cars for trips, taxi fleets, bus fleets, truck/cargo
fleets, and similar. The operator registers each vehicle and the contract under
which it is leased, and uses the app to **control their operational logistics**.

The domain is **logistics** — frame features, naming, and copy in those terms.

## Core domain model
Each vehicle is tracked together with its contract:
- **Vehicle** — identity, make/model, **plates**, and **status** (available /
  unavailable) so the operator knows if it is occupied.
- **Manager-in-charge** — the person responsible for the vehicle.
- **Driver** — who operates it.
- **Lessee / client** — the party the vehicle is leased to; may be an individual
  or a **company** moving cargo, valuables, or passengers.
- **Contract** — start date, end date, **cost**, **cost recurrence**, and
  **frequency**.

## What the operator wants to see (product priorities)
1. **A scannable list of vehicles**, keyed on status (occupied vs. free) — the
   primary surface after login.
2. **Drill into any unit** to open a profile: vehicle profile, manager/driver
   profile, or lessee/client profile.
3. **Reports** — operational records the operator requests.
4. **Settings & access control** — adjust contracts and control **who can access
   their information** (roles/permissions).

This is a **back-office operational tool, NOT an analytics dashboard.** Do **not**
build charts, KPI cards, stat counters, or dense statistics tables. The operator
wants the operation in its **raw** form: list → profile drill-down.

## Tech stack
- **Next.js 16 (App Router) + React 19 + TypeScript**
- **Tailwind CSS v4** — configured in CSS via `@import "tailwindcss"` and `@theme`
  in `app/globals.css` (there is **no** `tailwind.config.js`).
- **Supabase** for authentication and the Postgres database.
- Package manager: **pnpm**.

⚠️ Per `AGENTS.md`, this is a **modified Next.js** — read the relevant guide in
`node_modules/next/dist/docs/` before writing framework code, and heed deprecation
notices.

## Working agreements — read before coding
- **Design:** follow `.claude/design.md` for all UI/UX (Apple-inspired language,
  the xFleet color tokens, list→profile patterns, no dashboards).
- **Security:** follow `.claude/security.md` for anything touching auth,
  authorization, data access, input, or secrets (Supabase Auth, mandatory RLS
  tenant isolation, right-sized posture).
- **Permissions:** always honor `.claude/settings.json` (`allow` / `ask` / `deny`).
  If it conflicts with a guide, **settings.json wins**.
- **Reuse before creating**, keep changes consistent with existing patterns, and
  write code/comments in **English**.
- **No unnecessary comments.** Code must be self-explanatory through clear naming
  and structure. Add a comment **only** when strictly necessary — to explain a
  non-obvious *why*, a gotcha, or a constraint the code cannot express itself
  (e.g. "do not remove this call — it refreshes the session"). Do not narrate
  *what* the code already says, and never add docblocks that just restate the
  function name.
