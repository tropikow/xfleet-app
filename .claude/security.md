# xFleet — Security Guide

This document is the source of truth for security decisions on **xFleet**. Read it
before writing code that touches authentication, authorization, data access, input
handling, or secrets. It defines a security posture **calibrated to this product** —
not minimal, not over-engineered. Apply controls proportional to the actual risk:
a back-office logistics tool holding operators' commercial and contract data.

> **Non-negotiable, read first.** Before performing any action, you MUST honor the
> permission rules declared in `.claude/settings.json` (`allow`, `ask`, `deny`).
> Those lists are authoritative even when they feel redundant with this guide:
> - **`deny`** — never perform the action, even if it seems reasonable here.
> - **`ask`** — stop and request explicit confirmation before proceeding.
> - **`allow`** — pre-approved; proceed without prompting.
> If `settings.json` and this document disagree, **`settings.json` wins** and the
> conflict is surfaced to the user. New security constraints will be added there
> over time; re-check it rather than relying on memory.

---

## 0. Context that shapes the threat model

- **What xFleet is.** Operational logistics software for fleet owners/operators
  (rental cars, taxis, buses, trucks/cargo). It stores vehicles, plates, managers,
  drivers, lessees (individuals and companies), contracts, costs, and status.
- **What's sensitive.** Operators' business data: contract terms and pricing,
  counterpart (lessee/driver/manager) personal data, and **who is allowed to see
  it**. A leak is a commercial-confidentiality and personal-data problem, not a
  national-security one. Calibrate accordingly.
- **Stack.** Next.js 16 (App Router) + React 19 + TypeScript, with **Supabase**
  for authentication and a **Postgres database**. Most controls below are
  Supabase/Postgres-native — use them rather than rolling your own.
- **Threat model (right-sized).** Defend against the realistic attackers:
  credential stuffing, broken access control (one tenant reading another's data),
  injection, leaked secrets, and dependency vulnerabilities. Do **not** invest in
  controls aimed at nation-state actors or build heavyweight enterprise machinery
  the product doesn't yet warrant.

---

## 1. Authentication (Supabase Auth)

- **Use Supabase Auth as the identity provider.** Do not build a custom password
  store, custom session system, or custom password-reset flow. Supabase handles
  hashing, recovery, and tokens correctly — defer to it.
- **Never store or hash passwords yourself.** If a flow ever requires it, that's a
  design smell — stop and reconsider.
- **Sessions & tokens.** Use the official Supabase SSR/auth helpers for Next.js to
  manage sessions via secure, `HttpOnly` cookies. Do not place access/refresh
  tokens in `localStorage` or expose them to client JavaScript.
- **MFA.** Offer Supabase's TOTP-based MFA for operator/admin accounts. Encourage
  it for accounts that manage access control; do not force SMS-based 2FA.
- **Verify the user on the server.** On the server, derive identity from the
  validated Supabase session (`supabase.auth.getUser()`), never from a client-sent
  user id or unverified header. Treat all client input as untrusted.
- **Lockout / abuse.** Rely on Supabase's built-in rate limiting for auth
  endpoints; add app-level throttling only where a concrete abuse path exists.

---

## 2. Authorization & multi-tenant data isolation (the #1 risk)

Broken access control is the most likely and most damaging failure for this
product: one operator seeing another operator's fleet, or a low-privileged user
seeing data they shouldn't. Treat this as the top priority.

- **Row Level Security (RLS) is mandatory.** Every table holding operator data
  (vehicles, contracts, lessees, drivers, managers, costs, reports) must have RLS
  **enabled** with explicit policies. A table without RLS is a bug.
- **Scope every row to its owner/tenant.** Rows carry an owner/organization id;
  policies must restrict `select/insert/update/delete` to the authenticated
  principal's tenant via `auth.uid()` (or an organization claim). Default to
  deny; grant explicitly.
- **Model roles for the access-control feature.** The product lets operators
  "control who enters their information." Implement this as real roles/permissions
  (e.g. owner, manager, viewer) enforced **in the database via RLS**, not merely
  hidden in the UI. UI gating is convenience; the DB policy is the control.
- **Never use the service-role key in client or edge-exposed code.** The Supabase
  `service_role` key bypasses RLS. It belongs only in trusted server-side code
  (and ideally narrow, audited paths). Anything reachable by the browser uses the
  `anon` key under RLS.
- **Authorize on the server for every mutation.** Server Actions / route handlers
  must re-check that the current user may act on the target row. Do not trust that
  the client only sent ids it's allowed to touch.

---

## 3. Input handling & injection

- **Parameterized queries only.** Use the Supabase client / parameterized SQL.
  Never build SQL by string concatenation. Avoid raw dynamic SQL; if unavoidable,
  it must be parameterized and reviewed.
- **Validate and type all input at the boundary.** Validate request bodies, query
  params, and form data with a schema (e.g. Zod) before use. Reject unexpected
  fields; enforce types, ranges, and formats (plates, dates, costs, enums like
  vehicle status).
- **Escape output / rely on React's escaping.** Do not use `dangerouslySetInnerHTML`
  with untrusted content. Keep XSS out by default.
- **File uploads (if added).** Validate type/size, store in Supabase Storage with
  per-tenant access policies, and never trust client-provided filenames or MIME.

---

## 4. Secrets & configuration

- **No secrets in the repo.** Keep keys in environment variables (`.env.local`,
  platform env). Ensure `.env*` is git-ignored. Never commit the Supabase
  `service_role` key, DB connection strings, or API secrets.
- **Public vs. private env.** Only the Supabase URL and `anon` key may be exposed
  to the client (`NEXT_PUBLIC_*`). The `service_role` key and any other secret must
  never carry the `NEXT_PUBLIC_` prefix.
- **Rotate on exposure.** If a secret is ever committed or leaked, rotate it
  immediately and scrub it; do not merely delete the line.
- **Least privilege for keys.** Prefer scoped/limited credentials over broad ones
  wherever Supabase/Postgres allows it.

---

## 5. Transport, headers & sessions

- **HTTPS everywhere.** All traffic — app, Supabase, APIs — over TLS. No mixed
  content. (Hosting platforms terminate TLS; don't downgrade it.)
- **Secure cookies.** Auth cookies are `HttpOnly`, `Secure`, and `SameSite=Lax`
  (or stricter). Managed by the Supabase SSR helpers — don't hand-roll.
- **Sensible security headers.** Set a reasonable Content-Security-Policy,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and frame protections via
  Next.js config/middleware. Right-sized, not maximal — start with safe defaults
  and tighten as needed.
- **CSRF.** Prefer same-site cookies + server-side session verification. For
  mutating endpoints, rely on the SSR auth helpers' protections rather than custom
  token schemes unless a gap is identified.

---

## 6. Privacy & data handling

- **Collect only what the operation needs.** Vehicles, contracts, parties, costs,
  status. Avoid gathering personal data beyond what the logistics workflow
  requires.
- **Personal data of counterparts.** Driver/manager/lessee details are personal
  data. Restrict access via RLS to the owning operator and their authorized roles;
  do not expose it in shared/global queries, logs, or error messages.
- **Don't leak data through errors/logs.** Return generic errors to clients; keep
  detail in server logs. Never log secrets, tokens, full request bodies with
  personal data, or full DB rows of sensitive tables.
- **Deletion.** Support removing/ending contracts and deleting records in a way
  that actually removes or de-identifies personal data when required.

---

## 7. Dependencies & supply chain

- **Keep dependencies current.** Patch known vulnerabilities promptly; prefer
  automated dependency-update PRs. The dependency surface (Next.js, React,
  Supabase SDKs) is the most realistic external attack path.
- **Audit regularly.** Run dependency vulnerability checks (e.g. `pnpm audit`) and
  address high-severity findings. Don't add dependencies casually — each one is
  attack surface.
- **Pin and review.** Review new packages before adding; prefer well-maintained,
  widely-used libraries.

---

## 8. Auditability (proportional)

- **Log security-relevant events.** Authentication, access-control/role changes,
  and contract creation/modification/deletion. The operator's settings feature
  controls *who* accesses data — record changes to that.
- **Make logs useful, not dangerous.** Logs should support "who changed this
  contract/permission and when" without containing secrets or unnecessary personal
  data.
- **Don't over-build.** Full SIEM/forensics tooling is out of scope at this stage;
  retain enough trail to investigate a dispute or incident.

---

## 9. Calibration — what NOT to do (avoid over-security)

To keep security proportional to this product, do **not**, without a concrete
justification:

- Build custom crypto, a custom auth/session system, or a custom password store —
  Supabase covers this.
- Add nation-state-grade controls, hardware security modules, or complex
  zero-trust infrastructure the product doesn't need yet.
- Introduce heavy enterprise machinery (dedicated WAF appliances, full DLP, SSO
  federation, SOC2 tooling) before there's a customer/compliance reason.
- Add so much friction (excessive prompts, gratuitous re-auth) that operators work
  around it. Usable security is more secure than ignored security.

Right-sized means: **Supabase Auth + strict RLS + validated input + secret hygiene
+ current dependencies + HTTPS + proportional logging.** That covers the realistic
threats for xFleet.

---

## 10. Pre-merge security checklist

- [ ] Honors `.claude/settings.json` `allow` / `ask` / `deny` rules.
- [ ] Every new table has **RLS enabled** with explicit, tenant-scoped policies.
- [ ] No `service_role` key (or other secret) reachable from client/edge code.
- [ ] Server derives identity from the validated Supabase session, not client input.
- [ ] Mutations re-authorize the user against the target row on the server.
- [ ] Input validated with a schema at the boundary; queries parameterized.
- [ ] No secrets committed; only `anon`/URL exposed via `NEXT_PUBLIC_*`.
- [ ] Errors/logs leak no secrets or unnecessary personal data.
- [ ] Dependencies current; no known high-severity vulnerabilities introduced.
- [ ] Auth cookies `HttpOnly`/`Secure`/`SameSite`; HTTPS enforced.

---

## Appendix A — Acronyms

- **RLS** — Row Level Security (Postgres/Supabase per-row access policies)
- **MFA / 2FA** — Multi-Factor / Two-Factor Authentication
- **TOTP** — Time-based One-Time Password
- **SSR** — Server-Side Rendering
- **RBAC** — Role-Based Access Control
- **CSP** — Content Security Policy
- **CSRF** — Cross-Site Request Forgery
- **XSS** — Cross-Site Scripting
- **PII** — Personally Identifiable Information
- **TLS** — Transport Layer Security
