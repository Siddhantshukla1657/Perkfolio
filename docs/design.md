# Perkfolio — Design Document

> **Status:** Draft | **Last updated:** July 24, 2026

## 1. Design Principles

- **Look like a trading terminal, not a consumer app.** The product's core claim is "these numbers are real and auditable" — the visual language has to earn that before a single word of copy does. Precision over friendliness.
- **Every number is a source, not a summary.** No figure appears anywhere in the UI without a way to click into where it came from. In Phase 1 this chain is pre-authored alongside the mock data, not generated live — the UI guarantee is real, the backend behind it isn't yet.
- **Urgency should be felt, not just labeled.** Expiring value gets visual weight — decay, motion, position — instead of a badge that says "expiring soon."
- **Two personas, two tones.** The card member view is urgent, personal, dark. The issuer view is calm, aggregate, analytical.
- **Restraint over decoration.** Glass/blur effects are functional (used to focus attention in the trace modal), not applied everywhere as texture. No gradients, no default shadows, no rounded-corner-and-drop-shadow "AI dashboard" look.
- **No feature undermines the credibility argument.** Anything tonally playful (e.g. a dryly-funny copy generator) works against principle 1 and has been cut from scope — see `feature.md` Deferred section.

## 2. User Flows

### 2.1 Card Member — Portfolio Review

```mermaid
flowchart LR
    A[Load Portfolio] --> B[Heat Map View]
    B --> C[Click a Benefit]
    C --> D[Benefit Detail Row]
    D --> E[Click Trace Icon]
    E --> F[Trace Chain Modal]
    F --> G{Nudge exists?}
    G -->|Yes| H[Nudge Card Visible]
    G -->|No| B
```

Member lands on the portfolio heat map — the single always-current view of unclaimed value, sorted by urgency. They click into a benefit box, which expands into a detailed row (options-chain style: allocated value, used value, days-to-expiry). From there, clicking the trace icon opens the receipt-tape trace modal showing transaction → matched rule → T&C clause. If the benefit was classified Unaware or Near-miss, a nudge card is visible inline on the detail row with a concrete next action and deadline.

### 2.2 Simulated Live Transaction (Phase 1 Demo Flow)

```mermaid
flowchart LR
    A[Click Simulate] --> B[Local classifier mirror runs]
    B --> C[React state updates]
    C --> D[Portfolio Heat Map Re-renders]
    D --> E{Classification = Unaware or Near-miss?}
    E -->|Yes| F[Nudge Generated Locally]
    E -->|No| D
```

This is the demo's centerpiece moment, and it is deliberately backend-free in Phase 1. A pre-authored synthetic transaction is appended to local React state; a small JS function that mirrors the Phase 2 classifier rules (PRD 7.1.2) runs against it; the heat map box for the matching benefit updates within a target of under 200ms since there's no network round-trip. If it produces an Unaware/Near-miss classification, a nudge animates in. **This flow is presented internally as a simulation, and only becomes a real live-pipeline demo once Phase 3's WebSocket layer replaces this local mechanism** — the two should not be conflated when writing the pitch script.

### 2.3 Issuer — Mismatch Review

```mermaid
flowchart LR
    A[Issuer View Landing] --> B[Aggregate Mismatch Chart]
    B --> C[Filter by Benefit Category]
    C --> D[Drill into Category Detail]
    D --> E[View Contributing Classification Breakdown]
```

Issuer product team lands on a lighter, BI-styled aggregate view. In Phase 1 this renders from a small pre-aggregated mock summary object, not a live computation — it becomes data-driven from real claim events in Phase 3. Filtering by benefit category drills into which specific benefits are structurally unused (mismatched) vs. simply unnoticed (unaware).

## 3. Key Screens / Views

### 3.1 Portfolio Heat Map (Card Member — primary/hero screen)

- **Purpose:** Single always-current view of a member's unclaimed benefit value, communicating scale and urgency at a glance. Highest polish priority — this is validated directly in Phase 1 against the full mock dataset rather than left as an open layout question.
- **Key elements:** Treemap grid where box size = dollar value at stake, box color = classification bucket (blue/amber/red per section 4). Header shows a large monospace total unclaimed-value figure. Each box shows benefit name, value, and days-to-expiry in small mono type.
- **States:**
  - *Empty* — new member with no transaction history: single centered message, no boxes, no false urgency.
  - *Loading* — skeleton boxes with a subtle pulse, not a spinner.
  - *Error* — since Phase 1 has no network calls, this state simulates a stale-data scenario for demo/testing purposes only: a small inline banner, terminal-log style, last-known data stays visible.
  - *Populated* — full heat map, sorted by urgency.

### 3.2 Benefit Detail Row (Card Member)

- **Purpose:** Options-chain-style expanded view of a single benefit's numbers.
- **Key elements:** Columns for allocated value, used value, days-to-expiry, classification tag, trace icon, nudge icon (if applicable). All numeric columns monospace, right-aligned.
- **States:** empty (benefit exists, zero transaction history, grayed, no classification yet); loading (row shimmer); error (trace lookup failed against mock data — icon shows disabled state with tooltip); populated (full row).

### 3.3 Trace Chain Modal ("Receipt Tape")

- **Purpose:** Makes the traceability claim concrete and inspectable. In Phase 1, the chain content is pre-authored per mock benefit — every mock benefit record ships with a complete chain so the "100% of demo dataset" claim (PRD 7.1.3) is literally true, not aspirational.
- **Key elements:** Modal opens with a blur/glass backdrop — the one deliberate strong-glass moment in the system. Content area is raw and un-carded — monospace text unspooling top to bottom like a printed receipt: raw transaction → matched entitlement rule → source T&C clause, each with its own timestamp/ID. Subtle dot-matrix/perforated-edge texture at top and bottom.
- **States:** loading (tape "printing" reveal animation, not a spinner); error (torn-edge visual, "trace unavailable" — should not occur in Phase 1 since every mock record has a chain; kept for Phase 2 real-data reliability); populated (full chain).

### 3.4 Nudge Card (Card Member)

- **Purpose:** Delivers a concrete, dated next action for Unaware and Near-miss classifications only — Mismatched benefits never get a nudge here, per the classifier's alert-fatigue reasoning (PRD 7.1.4).
- **Key elements:** Compact inline card attached to the relevant benefit row — action text, deadline, single primary action button. No dismiss-and-forget pattern.
- **States:** active (deadline approaching, decay treatment from section 5); resolved (brief confirmation, then removed); expired (deadline passed unclaimed — no obituary/delight treatment; simply moves to an expired state in the list. See `feature.md` Deferred for why the obituary concept was cut).

### 3.5 Issuer Mismatch View

- **Purpose:** Second persona's screen — aggregate signal for redesigning benefits, not member-level detail.
- **Key elements:** Lighter background, standard sans type, horizontal bar chart of mismatch concentration by benefit category, filterable by card product. No urgency/decay treatment — analytical, not time-pressured.
- **States:** empty (no data for selected filter); loading (standard skeleton, no terminal styling); error (standard inline banner); populated (chart + drill-down table). In Phase 1, populated is the only realistic state since data is a static mock object.

### 3.6 Checkout-Time Capture Overlay (Future / not in Phase 1)

- **Purpose:** Demonstrates the prevention layer — flags benefit eligibility inline on a checkout page.
- **Status:** Explicitly moved out of Phase 1 scope. It depends on real transaction matching that doesn't exist until Phase 2, and the DOM-scanning + eligibility-matching problem is materially different from prior extension work, not a direct reuse (see `architecture.md` §10). Design spec kept here for when the dependency is ready.
- **Key elements:** Small non-blocking toast/banner injected near the checkout button, terminal-mono styled. One-line eligibility message plus a "pre-fill claim" action.
- **States:** hidden (no match); visible (match found); confirmed (claim pre-filled, review in dashboard later).

## 4. Component Library / Style Guide

| Token | Value | Usage |
|---|---|---|
| Background (base) | `#0a0e14` | App background, near-black not pure black |
| Panel surface (glass) | `rgba(255,255,255,0.04)` + `backdrop-filter: blur(12px)` | Cards, benefit boxes, modals |
| Border (hairline) | `rgba(255,255,255,0.08)`, 1px | Panel edges, dividers |
| Classification — Unaware | Cool blue, `#5B8DEF` (desaturated) | Unaware benefit boxes, tags, nudges |
| Classification — Mismatched | Muted amber, `#C99A4A` | Mismatched benefit boxes, tags |
| Classification — Near-miss | Hot orange/red, `#E0603D` | Near-miss benefit boxes, tags, urgent nudges |
| Claimed / positive | Desaturated green, `#4A9E7A` | Used/claimed value indicators only |
| Font — numeric/data | JetBrains Mono or IBM Plex Mono | All dollar figures, dates, IDs |
| Font — heading/label | Inter or Suisse Int'l | Section headers, nav, copy |
| Spacing scale | 4 / 8 / 16 / 24 / 40 / 64 px | Consistent across all screens |
| Corner radius | 4px max | Deliberately tight |
| Shadow | None on default surfaces; single soft shadow only on the trace modal backdrop | Reinforces flat, dense, terminal feel |

Issuer view overrides: lighter background (`#F5F6F8`), standard sans throughout, corner radius may relax to 8px.

## 5. Interaction Patterns

- **Simulated live updates (Phase 1):** Local state changes animate as a brief highlight/flash on the affected box (under 200ms) — no full re-render. In Phase 3 this same visual treatment is driven by real WebSocket pushes; the animation spec doesn't change, only the trigger source.
- **Expiry decay:** As days-to-expiry shrinks past defined thresholds, the heat map box gradually desaturates and/or a thin progress ring drains — continuous, not stepped.
- **Trace modal entry/exit:** Glass-blur backdrop fades in (~150ms) while the receipt-tape content "prints" downward.
- **Command palette:** `⌘K` / `Ctrl+K` opens a terminal-style command bar. Marked nice-to-have — cut first if Phase 1 hours run tight (see `phases.md`).
- **Nudge resolution:** Clicking a nudge's primary action opens an inline confirmation state within the same card, no navigation away.
- **Form validation (future checkout extension):** Inline, immediate, no submit-then-error round trips.

## 6. Accessibility

- Target **WCAG 2.1 AA** at minimum, given the financial-services context. This is not aspirational text — see `todo.md` Phase 1 for allocated implementation tasks.
- Classification colors are never the sole signal — each carries a text label and icon shape difference.
- All numeric/monospace text maintains minimum 4.5:1 contrast against `#0a0e14`; verify specifically after any glass/blur panel is applied.
- Full keyboard navigation for the heat map (arrow keys between boxes, Enter to expand, Esc to close the trace modal) — the command palette is never the only way to navigate.
- Trace modal and nudge cards are screen-reader accessible with proper ARIA roles/labels; the receipt-tape metaphor degrades to a clean linear list for assistive tech.

## 7. Responsive / Platform Behavior

- **Primary target: desktop web** — a deliberate scope choice given the information-density the terminal metaphor depends on.
- **Tablet (≥768px):** Heat map reflows to a 2-column list-hybrid; detail rows fully visible; trace modal near-fullscreen.
- **Mobile (<768px):** Heat map degrades to a sorted vertical list; command palette hidden in favor of a search field.
- **Issuer view** is desktop-first with no mobile requirement.

## 8. Edge Cases & Error States

- **Edge case:** Member has a benefit with zero eligible transactions in the mock dataset → box appears at minimal size, unclassified, "no activity yet" state rather than hidden.
- **Edge case:** Two benefits expire on the same day → sort uses value as tiebreaker; both get equal decay treatment.
- **Edge case:** A low-confidence match in the classifier mirror → shown with a dashed-border box state rather than silently defaulting to a bucket — protects the deterministic/auditable claim.
- **Error state (Phase 2+):** LLM explanation service latency/timeout → trace modal still opens with the full structured chain immediately; explanation text shows "generating..." falling back to a cached explanation. The numbers never wait on the LLM.
- **Error state (Phase 3):** WebSocket disconnects mid-demo → heat map keeps last-known state fully interactive, small persistent banner indicates stale data with manual refresh fallback.
- **Error state:** Simulated transaction produces no entitlement match → toast confirms "transaction processed, no eligible benefit" rather than silently doing nothing.

## 9. Open Design Questions
- [ ] Does the heat map's treemap layout hold up with a realistic number of benefit categories once the actual Phase 1 mock dataset is built — this must be answered empirically in Phase 1, not deferred further.
- [ ] Should the decay/urgency visual treatment have a "muted" toggle — some members may find a portfolio that visually looks like it's "losing" stressful rather than motivating.
- [ ] Does the command palette get built at all in Phase 1, or cut first if hours run tight?
