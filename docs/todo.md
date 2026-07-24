# Perkfolio — Todo

> **Last updated:** July 24, 2026. Check items off as they're completed; keep this file in sync with actual progress.

## Phase 1: Frontend Demo
- [ ] Define classifier rules as a shared spec (mirrors PRD 7.1.2) that both the Phase 1 JS mirror and the future Python service will implement identically
- [ ] Author the mock dataset
  - [ ] Design 4-6 benefit categories (breadth vs. depth call — resolve open question before writing data)
  - [ ] Hand-write Unaware cases (zero historical matches despite eligible spend)
  - [ ] Hand-write Mismatched cases (unclaimed across 2+ consecutive periods — not random generation)
  - [ ] Hand-write Near-miss cases deliberately (right merchant/category, wrong card OR ≤7-day lapse) — these are the hardest to fake convincingly, budget extra time here
  - [ ] Attach a complete pre-authored trace chain (transaction → rule → clause) to every mock benefit — no exceptions
  - [ ] Write hand-authored nudge text + deadlines for every Unaware/Near-miss record
- [ ] Build Portfolio Heat Map
  - [ ] Treemap layout (box size = value, color = classification)
  - [ ] Validate layout against the actual mock dataset's category count — resolve the open design question directly, don't leave it open
  - [ ] Empty / loading / error / populated states
  - [ ] Urgency sort (soonest expiry weighted by value)
- [ ] Build Benefit Detail Row
  - [ ] Options-chain-style columns, monospace right-aligned
  - [ ] All four states (empty/loading/error/populated)
- [ ] Build Trace Chain Modal
  - [ ] Glass-blur backdrop + "printing" reveal animation
  - [ ] Receipt-tape visual with dot-matrix/perforated edge
  - [ ] Screen-reader linear-list fallback
- [ ] Build Nudge Card
  - [ ] Active / resolved / expired states
  - [ ] Inline resolution (no navigation away)
- [ ] Build Simulated Live Transaction Flow
  - [ ] Local state trigger (button/action)
  - [ ] JS classifier mirror implementation
  - [ ] Highlight-flash animation on affected box (<200ms)
  - [ ] Nudge-generation-on-simulate path
- [ ] Build Issuer Mismatch View (static)
  - [ ] Pre-aggregated mock summary object
  - [ ] Horizontal bar chart, category/product filters
  - [ ] Drill-down table
- [ ] Accessibility pass (not deferred — built alongside each screen above)
  - [ ] Keyboard navigation: arrow keys on heat map, Enter to expand, Esc to close modal
  - [ ] ARIA roles/labels on trace modal and nudge cards
  - [ ] Contrast check on all monospace text against `#0a0e14`, re-check after glass/blur applied
- [ ] Style system: implement design tokens from `design.md` §4 (colors, spacing, corner radius, typography)
- [ ] Command palette (`⌘K`) — build only if time remains after everything above
- [ ] Full demo run-through with the exact scripted mock dataset
- [ ] Confirm zero network calls occur anywhere in the Phase 1 build (grep for fetch/axios/websocket usage as a final check)

## Phase 2: Real Backend Pipeline
- [ ] Postgres schema per `architecture.md` §5
- [ ] Entitlement mapper: batch job against synthetic transaction set
- [ ] Valuation engine: allocated vs. used value, cap/percentage handling
- [ ] Port classifier from JS mirror to Python, using the identical rule spec from Phase 1
- [ ] Classifier parity test: Python output must match Phase 1 hand-labeled ground truth on every mock record
- [ ] Traceability layer: write `matched_rule` and `source_clause_ref` at Claim Event creation time
- [ ] LLM explanation service wired to classifier output
- [ ] Cached-fallback path for LLM latency/timeout
- [ ] API layer per `architecture.md` §6

## Phase 3: Real-Time Layer & Live Issuer Data
- [ ] WebSocket server implementation
- [ ] `/api/transactions/simulate` endpoint (replaces Phase 1 local trigger)
- [ ] Frontend: swap local-state trigger for WebSocket subscription (reuse the Feature 6 visual treatment)
- [ ] Wire Issuer Mismatch View to `/api/issuer/mismatch-summary`
- [ ] Disconnect/reconnect UX: stale-data banner, manual refresh fallback
- [ ] Latency test: confirm under-2-second update after a real simulated transaction

## Phase 4: Prevention Layer (Stretch, Future)
- [ ] Scope the DOM-scanning approach as new work (not a reuse assumption) before estimating effort
- [ ] Checkout-page eligibility detection
- [ ] Inline toast/banner UI
- [ ] Pre-fill claim action, linked back to dashboard review

## Backlog / Unscheduled
- [ ] Command palette, if not completed in Phase 1
- [ ] Any further classifier rule refinement once real transaction data exists in Phase 2

## Explicitly Not On This List
- Benefit Obituary Generator — dropped, not deferred. See `feature.md` Deferred section before adding this back.
