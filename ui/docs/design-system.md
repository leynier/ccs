# CCS Dashboard Design System

A page-level design system for the dashboard. The current references are `pages/cliproxy.tsx` (list plus detail), `pages/home.tsx` (monitor) and `pages/health.tsx` (report). New pages adapt to these references, not the other way around.

The v2 revision in [`design-decisions.md`](./design-decisions.md) replaced the palette, the page identity rules and several primitives. Where an older revision note disagrees with this document, this document wins.

> Live preview in dev: `bun run dev` then visit `/_styleguide`.

---

## 0. Layout invariants (NEVER VIOLATE)

These rules precede archetype choice. When an archetype seems to require violating them, the archetype is wrong, not the rule.

### 0a. The topbar owns page identity

`components/layout/topbar.tsx` renders the group, the page title as the only `<h1>`, and `document.title`. All three come from `lib/navigation.ts`, which also feeds the sidebar and the command palette. Pages do not repeat their name in a rail, a hero or a heading. Register a new route there once.

### 0b. Nothing promotional in the chrome

The topbar holds navigation, connection state, search, privacy, theme and the More menu. Outbound links and sponsorship live in the More menu. Announcements do not get a banner above page content.

### 0c. The list always keeps its room

In a list plus detail page the list is the reason the rail exists. Secondary widgets below it start collapsed and scroll inside their own bounded area, so they can never push the list to zero height.

### 0d. One pane at a time on narrow screens

List plus detail pages use `MasterDetail` (`components/layout/master-detail.tsx`): side by side from `lg`, two steps with a back button below it. Never render a second copy of the page tree for mobile; two mounted trees mean duplicate requests, ids and state.

A form beside its source file uses `SplitView` (`components/layout/split-view.tsx`): two panes when there is room, a two-way switch otherwise, so an editor always gets the full height of a phone. The app sidebar follows the same `lg` breakpoint and becomes a drawer below it.

### 0d-bis. Phones and touch

- Every control reaches 40px on touch: the primitives in `components/ui/` handle it with `pointer-coarse:`. A hand-written `<button>` needs its own `pointer-coarse:min-h-10`, or an `after:-inset-3` hit area when it must stay small.
- Fields render at 16px on touch (`index.css`); a smaller size makes iOS zoom the page on focus.
- Use `dvh`, never `vh` or `svh`, and keep the safe-area padding that `layout.tsx` applies.
- `short:` matches heights up to 480px: a landscape phone, or any phone with its keyboard open. `main` then keeps 30rem per page and scrolls.
- A row of tabs that cannot fit swipes with `scroll-strip`; nine or more destinations use a `Select`.
- A hidden column or diagram needs its data somewhere else on the narrow layout: a line under the name (`accounts-table.tsx`) or a list (`account-traffic-list.tsx`).
- Read breakpoints with `useMediaQuery('(max-width: …)')`. jsdom matches nothing, so this direction gives tests the desktop tree.
- Check 320, 390, 768 and 844x390 before calling a page done.

### 0e. Form and JSON panes are user-resizable

The **middle (form) and right (json) panes of `ConfigLayout` MUST be horizontally resizable** by the user via a draggable divider:

- The left rail is **unified across pages but content-fit** — same envelope, same primitives, but the actual width adapts to its header content. Constraints: `min-w-[240px]` (floor — header controls never squeeze into a wrap) and `max-w-[360px]` (cap — rail can't dominate the body even when an entity label is unusually long; per-item `truncate` inside `ListPane` handles labels beyond that). The rail is NOT user-resizable — only the form↔json split is.
- The form ↔ json divider is the **only adjustable split**. Users frequently want a wide form for entering env values OR a wide json pane for reading effective config — never both at the design-time defaults.
- **Default ratio: form ~45% / json ~55%** of the body width remaining after the rail. The json pane is **slightly larger by default** because the canonical cliproxy reference shows users spend more time reading effective configuration than editing one field at a time. Persist the user's chosen ratio **per page** via `react-resizable-panels` `autoSaveId`. `ConfigLayout`'s `storageKey` prop is optional and **defaults to a key derived from `window.location.pathname`** (so each route gets its own localStorage slot automatically and split state never bleeds across unrelated Config pages). Pass an explicit key only when sub-routes should share state, or to opt out of pathname coupling.
- Each pane has an enforced **minimum size of 30%** of the resizable container (the body width after the rail), via `react-resizable-panels`' percentage-based `minSize`. On a 1280px viewport with a 280px rail this lands around 300px per pane — readable but not generous; on standard 1500px+ viewports it lands at 360px+, the practical comfort floor. The library's `minSize` API does NOT support pixel values in v3; if hard pixel floors become necessary later, layer a `onResize` clamp on top.
- When the json pane is omitted (`json={undefined}`), the form expands to fill the remaining width — no divider rendered.
- Below the `<1024px` breakpoint the layout collapses to tabs (Browse / Configure / JSON) — resizing is irrelevant in tab mode.

This satisfies the recurring need to widen one pane to inspect a long env block or read raw configuration without losing the rail-anchored shell.

---

## 1. Page shapes

| Page shape       | Reference                             | Structure                                                                                                     |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| List plus detail | `pages/cliproxy.tsx`, `pages/api.tsx` | `MasterDetail` with actions above the list                                                                    |
| Monitor          | `pages/home.tsx`, `pages/analytics`   | Centered column, one figure strip, then sections ordered by the question they answer                          |
| Report           | `pages/health.tsx`                    | Verdict, items that need action with their fix visible, then everything else collapsed                        |
| Records          | `pages/accounts.tsx`                  | Records first, one primary action per row, the rest in a row menu, reference material in a closed `<details>` |
| Sections         | `pages/settings`                      | Section rail with full labels; the raw file is an opt-in side panel                                           |

---

## 2. Body archetypes

### 2a. Config — 3-pane

**Canonical reference:** `pages/cliproxy.tsx`

```
┌──────────┬──────────────────┬──────────┐
│ left     │ form (FormPane)  │ json     │
│ rail     │                  │ (right)  │
└──────────┴──────────────────┴──────────┘
```

Left rail = `ListPane` (multi-entity) or `SectionRail` (single-entity, with `IntersectionObserver` scroll-spy). Form and JSON panes are middle and right respectively.

```tsx
<ConfigLayout
  left={<ListPane …/>}            // multi-entity
  // OR
  left={<SectionRail …/>}         // single-entity
  form={<FormPane>…</FormPane>}
  json={<JsonPane data={…} />}
/>
```

**Rules:**

- Save action lives **only** in `FormPane` footer
- Form ↔ json split is **user-resizable** with persisted ratio (see §0e). Left rail width is fixed.
- `<1024px`: collapses to tabs (Browse | Configure | JSON) — divider is hidden in tab mode
- `JsonPane` is read-only by default; opt-in `editable` for cliproxy-style inline editing

### 2b. Monitor — KPI row + 12-col grid

**Canonical reference:** none in this PR. Health used to be the reference but went bespoke (§1d). The primitives (`MonitorLayout`, `KpiRow`, `KpiCard`, `MonitorGrid`, `MonitorCard`) ship and remain available; first page to genuinely need them becomes the next reference.

```
┌────────────────────────────────────────┐
│ KpiRow (≤4 hero numbers)               │
├────────────────────────────────────────┤
│ MonitorGrid (12-col):                  │
│   <MonitorCard span={…}/>              │
└────────────────────────────────────────┘
```

```tsx
<MonitorLayout kpis={<KpiRow>…</KpiRow>}>
  <MonitorGrid>
    <MonitorCard span={6} variant="terminal" title=…>…</MonitorCard>
  </MonitorGrid>
</MonitorLayout>
```

**Rules:**

- `KpiRow` only when ≤4 hero numbers; more → group inside the grid
- One primary viz per page, span ≥8 cols
- `variant="terminal"` for live-log / `health --watch` aesthetics

---

## 3. Composing a new page

1. Add the route to `App.tsx` and to `lib/navigation.ts`.
2. Pick a page shape from §1 and copy its container: `mx-auto max-w-* space-y-5 p-4 sm:p-6` for scrolling pages, `MasterDetail` for list plus detail.
3. Cover loading, empty and error states. An empty state names what is missing and offers the action that fixes it.
4. Add strings to every locale. The parity test fails otherwise.

---

## 4. Anti-patterns (REJECT IN REVIEW)

- A page title inside the page, or a second identity strip under the topbar.
- Truncated navigation labels. If labels do not fit, the container is wrong.
- Uppercase or letter-spaced labels, text under 11px, and `text-muted-foreground` with an opacity modifier. The muted token is already the contrast floor.
- Explanations above the records they explain.
- `window.confirm`, `window.prompt`, or a destructive action without `ConfirmDialog`.
- `navigator.clipboard` directly. Use `lib/clipboard.ts`: the API does not exist when the dashboard is served over plain HTTP on a LAN or VPN address.
- Icon-only buttons, switches or inputs without an accessible name.
- Hover-only controls. Reveal on hover must also reveal on focus and stay visible on touch layouts.
- Two y-axes on one chart, or a truncated or rounded number that hides its unit.

---

## 5. Color & accent usage

The palette is cool graphite neutrals plus the ember orange of the CCS mark, defined as CSS variables in `src/index.css` for both themes. Every color goes through these tokens:

| Token                                     | Role                             | When to use                                                                           |
| ----------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- |
| `--background`                            | Page canvas                      | Behind everything                                                                     |
| `--card`                                  | Surface                          | Panels, rails, topbar, inputs                                                         |
| `--muted`                                 | Hover, selected row, meter track | The only hover fill; never `--accent`                                                 |
| `--muted-foreground`                      | Secondary text                   | Labels, hints, metadata                                                               |
| `--primary`                               | Main action                      | One per view                                                                          |
| `--accent` (ember)                        | Selected, focused, brand         | Active navigation icon, switches, focus rings                                         |
| `--success`, `--warning`, `--destructive` | State                            | Dots, icons, borders, short labels. Body copy in a tinted notice stays `--foreground` |
| `--chart-1` to `--chart-4`                | Chart series                     | Fixed order, validated for color vision deficiency in each theme                      |

Healthy is quiet: quota meters are neutral until a window is at 20% or less (`warning`) or exhausted (`destructive`), so color always means "look here".

### 5a. The 1-accent-dot rule

Each FormSection gets **exactly one accent dot** (1.5px circle, `bg-accent`) prefixing its title, and **one 2px Crail stripe** on the leading edge. These are the only places `--accent` saturates inside the body.

The header bars (FormPane, JsonPane) carry a 1px `accent/40` strip at the top edge — a quiet tie-back to the Save button at the bottom.

If a section needs more attention (e.g. a connected status), use an **outline pill** with `bg-accent/10` + `text-accent` + `border-accent/30`, never a filled `bg-accent` block in the body.

### 5b. Differentiating sibling panes

Form pane (`bg-card`) and JSON pane (`bg-muted/30`) MUST be visually distinct without a hard border line:

- **Form pane** = elevated card surface, active editing zone
- **JSON pane** = recessed muted surface, read-only inspection zone

Inside the JSON pane, the `<pre>` block uses `bg-card/80` with `shadow-inner` so the code sits in a subtle embossed well — the user can tell at a glance which side is "yours to edit" and which is "computed for you to read".

### 5c. Status pills

Use small sentence-case pills (11px font, `rounded`, 1px border) for status. Two tones:

- **Active / accent**: `border-accent/40 bg-accent/10 text-accent` — for `editable`, `connected`, `sensitive`, `default`
- **Neutral / muted**: `border-border bg-muted/60 text-muted-foreground` — for `read only`, `unset`, `disabled`

Do not use `bg-emerald-*` / `bg-amber-*` / `bg-blue-*`. The status tokens carry both themes, so a raw color also needs a `dark:` twin and drifts.

### 5d. Errors and danger

`--destructive` is the **only** red in the system. Use it for:

- Inline form validation errors (`text-destructive` for messages, `border-destructive/40` on bad inputs)
- Anti-pattern callouts in docs (the `§0 invariants` callout in `/_styleguide` uses it)
- Truly destructive button actions ("Delete account", "Reset config")

Never tint a description band, an info banner, or a hover state with `--destructive`.

### 5e. Quick checklist for a new pane

- [ ] FormSections use `bg-card/60` with the leading accent stripe + accent dot before each title
- [ ] FormPane header has a 1px `accent/40` top strip and a `from-card to-card/70` gradient
- [ ] FormPane footer uses `bg-muted/40` to anchor the primary save action
- [ ] JsonPane shell uses `bg-muted/30`; header uses `bg-card/80` with the accent dot + status pill
- [ ] No raw `text-blue-500`, `bg-green-100`, etc. — only palette tokens
- [ ] Hover states change opacity of existing tokens, not hue (e.g. `before:bg-accent/30 hover:before:bg-accent/70`)

### 5f. Interactive states (the three-tier intensity ladder)

Every interactive element uses the same intensity ladder for accent presence:

| State          | Accent intensity           | Example                                              |
| -------------- | -------------------------- | ---------------------------------------------------- |
| Default        | `accent/30`                | FormSection leading stripe at rest                   |
| Hover / scan   | `accent/70`                | FormSection stripe on mouse-over (peripheral cue)    |
| Focus / active | `accent` solid + soft ring | FormSection on `focus-within`, ListPane selected row |

`FormSection` implements all three: stripe goes `30 → 70 → 100`, plus a soft `ring-accent/20` and shadow lift on focus-within. The user always knows which group "owns" their cursor.

`ListPane` selected row uses the same ladder: 3px Crail stripe on the leading edge + `bg-accent/10` row tint + accent-tinted icon and badge. Hover gives a `accent/30` stripe preview without the row tint. This visually links the selected entity to the FormSection treatment on the right.

Sticky headers (`FormPane.header`) include a soft inset bottom shadow so when the body scrolls under, depth is preserved without a hard divider line.

### 5g. Sensitive fields

Fields whose label matches the heuristic in `src/lib/sensitive-label.ts` (`isSensitiveLabel(label)`) are **automatically** rendered as sensitive. The pattern covers the common conventions: `AUTH_TOKEN | ACCESS_TOKEN | REFRESH_TOKEN | BEARER_TOKEN | API_KEY | API_TOKEN | API_SECRET | CLIENT_ID | CLIENT_SECRET | AWS_ACCESS_KEY_ID | AWS_SECRET_ACCESS_KEY | GCP/AZURE/GITHUB/GITLAB/OPENAI/ANTHROPIC/GEMINI variants of the above | PRIVATE_KEY | SSH_KEY | JWT | OAUTH | CREDENTIAL | PAT | PASSWORD | PASSPHRASE | WEBHOOK_SECRET | HMAC_KEY | SIGNING_KEY`. The match is case-insensitive and tolerates `_` / `-` separators. If the heuristic doesn't match a label that IS a credential, pass `sensitive` explicitly. Adding a new pattern means editing one regex in `sensitive-label.ts` — every consumer (Field, MaskedInput callers that delegate, future helpers) picks it up automatically.

The treatment:

- Lock glyph (`lucide-react/Lock`) prefixing the label, tinted `accent/70`
- "sensitive" status pill on the right of the label row (accent tones per §5c)
- `<input type="password">` by default with a reveal/hide eye-toggle on the right edge
- Focus ring uses `ring-accent/40` + `border-accent/50` (vs. neutral `ring-ring` for ordinary fields) — the only place a default focus ring is overridden

Pages MUST NOT roll their own sensitive-field UI. If the heuristic doesn't match a label, pass `sensitive` explicitly.

### 5h. Raw configuration content

JSON content inside `JsonPane` renders **plain** — no inline syntax highlighting from this design system. A dedicated JSON viewer with its own color coding will replace the `<pre>` in a follow-up; until then the **chrome** of the pane (shell, header strip, accent dot, status pill, embossed code well) carries the §5 treatment, and the **content** stays uncolored. Pages MUST NOT add inline JSON tints in the meantime.

---

## 6. When NOT to use either archetype

These remain bespoke and are out of scope:

- `/login` — minimal centered shell
- Setup wizard — modal overlay
- Dialogs — Radix `Dialog`

---

## 7. Decisions

See [`design-decisions.md`](./design-decisions.md) for the resolved open questions and the rationale of every revision.
