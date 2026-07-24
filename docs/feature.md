# Perkfolio — Feature List

> **Status:** Draft | **Last updated:** July 24, 2026

## Feature Summary
| # | Feature | Category | Phase | Priority | Status |
|---|---|---|---|---|---|
| 1 | Portfolio heat map | Frontend | Phase 1 | Must-have | Planned |
| 2 | Benefit detail row | Frontend | Phase 1 | Must-have | Planned |
| 3 | Trace chain modal | Trust | Phase 1 | Must-have | Planned |
| 4 | Nudge card | Intervention | Phase 1 | Must-have | Planned |
| 5 | Behavioral classifier (rules-defined) | Intelligence | Phase 1 (JS mirror) / Phase 2 (Python) | Must-have | Planned |
| 6 | Simulated live transaction flow | Frontend / Demo | Phase 1 | Must-have | Planned |
| 7 | Issuer-facing mismatch view | Frontend | Phase 1 (static) / Phase 3 (live) | Should-have | Planned |
| 8 | Accessibility implementation | Frontend | Phase 1 | Must-have | Planned |
| 9 | Entitlement mapper | Data engine | Phase 2 | Must-have | Planned |
| 10 | Valuation engine | Data engine | Phase 2 | Must-have | Planned |
| 11 | Traceability layer (real, write-time) | Trust | Phase 2 | Must-have | Planned |
| 12 | LLM explanation service | Intelligence | Phase 2 | Should-have | Planned |
| 13 | Real-time WebSocket layer | Infra | Phase 3 | Must-have | Planned |
| 14 | Checkout-time capture extension | Prevention | Phase 4 | Stretch | Planned |
| 15 | Command palette | Frontend | Phase 1 | Nice-to-have | Planned |

*Priority: Must-have / Should-have / Nice-to-have. Status: Planned / In progress / Done.*

---

## 1. Portfolio Heat Map
**Category:** Frontend
**Phase:** Phase 1
**Priority:** Must-have

**What it does:** Single always-current view of a member's unclaimed benefit value as a treemap, sorted by urgency.

**User story:** As a card member, I want to see all my unclaimed benefit value in one ranked view, so that I know what's most urgent without reading fine print.

**How it works:**
1. Trigger: page load, reads local mock state (Phase 1) or `/api/members/:id/portfolio` (Phase 2+).
2. Logic: box size = dollar value at stake, box color = classification bucket, sort by soonest-expiry weighted by value.
3. Result: member sees a ranked, colored grid; clicking a box opens the detail row.

**Inputs:** Mock benefit records (Phase 1) or live portfolio data (Phase 2+).
**Outputs:** Rendered treemap UI.

**Edge cases & error handling:**
- Edge case: benefit with zero eligible transactions → minimal-size box, "no activity yet" state, never hidden.
- Edge case: two benefits expire same day → value is the tiebreaker.

**Dependencies:** Hand-labeled mock dataset (Phase 1); real pipeline (Phase 2+).

---

## 2. Benefit Detail Row
**Category:** Frontend
**Phase:** Phase 1
**Priority:** Must-have

**What it does:** Options-chain-style expanded row for a single benefit — allocated value, used value, days-to-expiry, classification tag.

**User story:** As a card member, I want to see the full numeric breakdown of a benefit, so that I understand exactly what's at stake.

**How it works:**
1. Trigger: click on a heat map box.
2. Logic: expands to a row showing all numeric columns, right-aligned monospace.
3. Result: member sees allocated/used/expiry, plus trace and nudge icons if applicable.

**Inputs:** Selected benefit's mock/real record.
**Outputs:** Expanded row UI.

**Edge cases & error handling:**
- Edge case: benefit exists with zero transaction history → grayed row, no classification yet.

**Dependencies:** Feature 1.

---

## 3. Trace Chain Modal
**Category:** Trust
**Phase:** Phase 1
**Priority:** Must-have

**What it does:** Shows the transaction → matched rule → source clause chain behind any displayed dollar figure.

**User story:** As a card member, I want to click any dollar figure and see exactly which transaction and clause produced it, so that I trust the number.

**How it works:**
1. Trigger: click the trace icon on a detail row.
2. Logic: Phase 1 reads a pre-authored chain object embedded in the mock record — no computation happens at click time. Phase 2+ reads a chain constructed at generation time by the traceability layer.
3. Result: modal opens with glass-blur backdrop, chain content "prints" top to bottom.

**Inputs:** Mock chain object (Phase 1) or `/api/claim-events/:id/trace` (Phase 2+).
**Outputs:** Rendered trace modal.

**Edge cases & error handling:**
- Error case: trace fetch fails (Phase 2+ only — should not occur in Phase 1 since every mock record ships with a complete chain) → torn-edge "trace unavailable" state.

**Dependencies:** Feature 2. Every Phase 1 mock benefit record must include a complete chain — no exceptions, since this is what makes the "100% traceability" claim literally true for the demo dataset.

---

## 4. Nudge Card
**Category:** Intervention
**Phase:** Phase 1
**Priority:** Must-have

**What it does:** Delivers a concrete, dated next action for Unaware and Near-miss classifications.

**User story:** As a card member, I want a concrete next action with a deadline for benefits I've missed, so that I don't lose value I was entitled to.

**How it works:**
1. Trigger: benefit is classified Unaware or Near-miss.
2. Logic: nudge text + deadline is attached to the benefit record (hand-written in Phase 1, LLM-generated with cached fallback in Phase 2+). Mismatched benefits never receive a nudge here.
3. Result: inline card on the detail row with action text, deadline, primary action button.

**Inputs:** Classification result + nudge content.
**Outputs:** Rendered nudge card; resolved/expired state transitions.

**Edge cases & error handling:**
- Edge case: deadline passes unclaimed → moves to expired state; no delight/obituary treatment (see Deferred section).

**Dependencies:** Feature 5 (classifier).

---

## 5. Behavioral Classifier (Rules-Defined)
**Category:** Intelligence
**Phase:** Phase 1 (JS mirror) / Phase 2 (Python)
**Priority:** Must-have

**What it does:** Sorts every unclaimed entitlement into Unaware, Mismatched, or Near-miss using the deterministic rules in `prd.md` §7.1.2 — never left undefined.

**User story:** As a card member, I want to understand why I missed a benefit, so that I know what to actually do about it. As an issuer, I want to know whether a miss is an awareness gap or a structural mismatch, so I fix the right thing.

**How it works:**
1. Trigger: applied to every entitlement in the mock dataset at authoring time (Phase 1) or to every real Match/Claim event (Phase 2).
2. Logic:
   - Unaware: zero historical Match events for the category despite eligible transactions existing.
   - Mismatched: eligible-but-unclaimed across 2+ consecutive entitlement periods.
   - Near-miss: a Match event exists but failed on exactly one dimension (wrong channel/card, or lapse ≤7 days).
3. Result: a label + the specific rule that fired, used to drive box color, nudge presence, and issuer routing.

**Inputs:** Match/claim history per benefit category.
**Outputs:** Classification label + firing rule (for traceability).

**Edge cases & error handling:**
- Edge case: two or more failed dimensions on a near-eligible transaction → falls back to Unaware/Mismatched based on history, explicitly not Near-miss.
- Edge case: low-confidence match → dashed-border UI state rather than silent default bucket.

**Dependencies:** None in Phase 1 (self-contained rules + mock data). Phase 2 depends on Feature 9 (entitlement mapper).

---

## 6. Simulated Live Transaction Flow
**Category:** Frontend / Demo
**Phase:** Phase 1
**Priority:** Must-have

**What it does:** Demonstrates the "prevention, not just reporting" argument via a locally simulated transaction — no network dependency.

**User story:** As a presenter, I want a live-feeling demo moment that can't fail due to network issues, so that the pitch's centerpiece is reliable.

**How it works:**
1. Trigger: simulate action/button click.
2. Logic: a pre-authored mock transaction is appended to React state; the JS classifier mirror (Feature 5) runs against it client-side.
3. Result: heat map box updates with a highlight flash (<200ms); nudge animates in if Unaware/Near-miss.

**Inputs:** Pre-authored mock transaction.
**Outputs:** Updated local state, re-rendered heat map, possible new nudge.

**Edge cases & error handling:**
- Edge case: simulated transaction has no entitlement match → toast confirms "transaction processed, no eligible benefit."

**Dependencies:** Feature 1, Feature 5. Replaced by a real WebSocket-backed version in Phase 3 (Feature 13) — same visual treatment, different trigger source.

---

## 7. Issuer-Facing Mismatch View
**Category:** Frontend
**Phase:** Phase 1 (static) / Phase 3 (live)
**Priority:** Should-have

**What it does:** Aggregate view of mismatch concentration by benefit category, for the issuer product team persona.

**User story:** As an issuer product team member, I want an aggregate view of structural mismatches, so I know which benefits to redesign.

**How it works:**
1. Trigger: navigate to issuer view.
2. Logic: Phase 1 renders from a small pre-aggregated mock summary object. Phase 3 computes aggregates from real claim events via `/api/issuer/mismatch-summary`.
3. Result: horizontal bar chart, filterable by category and card product, drill-down table.

**Inputs:** Mock summary (Phase 1) or live aggregate (Phase 3).
**Outputs:** Rendered chart + table.

**Dependencies:** None in Phase 1. Feature 11 (traceability) and Feature 9/10 in Phase 3.

---

## 8. Accessibility Implementation
**Category:** Frontend
**Phase:** Phase 1
**Priority:** Must-have

**What it does:** Actual WCAG 2.1 AA implementation — keyboard navigation, ARIA roles, contrast verification — with allocated build time, not left as unscheduled aspiration.

**User story:** As a card member using assistive technology, I want full keyboard and screen-reader access, so that the product is usable regardless of ability.

**How it works:**
1. Trigger: built alongside each screen, not as a post-hoc pass.
2. Logic: arrow-key navigation between heat map boxes, Enter to expand, Esc to close modal; ARIA roles/labels on trace modal and nudge cards; receipt-tape metaphor degrades to a linear list for screen readers; contrast checked specifically after glass/blur panels are applied.
3. Result: product usable via keyboard and screen reader without a separate "accessible mode."

**Dependencies:** Features 1–4.

---

## 9. Entitlement Mapper
**Category:** Data engine
**Phase:** Phase 2
**Priority:** Must-have

**What it does:** Matches transactions against benefit eligibility rules.

**User story:** As the system, I need to know which transactions are eligible for which benefits, so downstream valuation and classification have something to work from.

**How it works:**
1. Trigger: batch job against the synthetic/real transaction set.
2. Logic: checks merchant category, amount thresholds, timing windows, channel against each benefit's rules.
3. Result: Match event records with the specific rule that fired (or didn't).

**Inputs:** Transactions, benefit rule definitions.
**Outputs:** Match event records.

**Dependencies:** Data model (`architecture.md` §5).

---

## 10. Valuation Engine
**Category:** Data engine
**Phase:** Phase 2
**Priority:** Must-have

**What it does:** Computes dollar value of matched entitlements against defined terms; tracks allocated vs. used value.

**How it works:**
1. Trigger: runs after entitlement mapper.
2. Logic: applies flat/percentage-based/per-use valuation rules, respecting caps and entitlement periods.
3. Result: allocated/used value figures per entitlement.

**Inputs:** Match events, benefit value definitions.
**Outputs:** Valuation figures feeding the dashboard.

**Dependencies:** Feature 9.

---

## 11. Traceability Layer (Real, Write-Time)
**Category:** Trust
**Phase:** Phase 2
**Priority:** Must-have

**What it does:** Attaches the transaction → rule → clause pointer chain at generation time for every real computed figure.

**How it works:**
1. Trigger: fires whenever a Claim Event is created.
2. Logic: writes `matched_rule` and `source_clause_ref` directly onto the record — never reconstructed after the fact.
3. Result: every real dollar figure has a chain identical in structure to the Phase 1 pre-authored version.

**Dependencies:** Features 9, 10.

---

## 12. LLM Explanation Service
**Category:** Intelligence
**Phase:** Phase 2
**Priority:** Should-have

**What it does:** Generates plain-language explanation text attached to each classification — never makes the classification decision itself.

**How it works:**
1. Trigger: classifier produces a label + firing rule.
2. Logic: LLM call generates explanation text from the already-computed, already-verified structured data.
3. Result: natural-language explanation shown in the UI; falls back to a cached explanation on latency/timeout so the numbers never wait on the LLM.

**Dependencies:** Feature 5 (Phase 2 version).

---

## 13. Real-Time WebSocket Layer
**Category:** Infra
**Phase:** Phase 3
**Priority:** Must-have

**What it does:** Replaces the Phase 1 local simulation with a real live-update pipeline.

**How it works:**
1. Trigger: `POST /api/transactions/simulate` (or a real transaction feed).
2. Logic: pipeline runs, result pushed via WebSocket to connected clients.
3. Result: same visual treatment as Feature 6, now backed by a real pipeline; under-2-second latency target.

**Dependencies:** Phase 2 backend must be stable first.

---

## 14. Checkout-Time Capture Extension
**Category:** Prevention
**Phase:** Phase 4 (stretch, future)
**Priority:** Stretch

**What it does:** Flags benefit eligibility inline at checkout, pre-fills a claim.

**How it works:**
1. Trigger: checkout page load, DOM scan for merchant/category match.
2. Logic: matches against real entitlement data (requires Phase 2).
3. Result: inline toast/banner with a pre-fill claim action.

**Dependencies:** Phase 2 real entitlement matching. Scoped as new work, not a direct reuse of prior extension architecture.

---

## 15. Command Palette
**Category:** Frontend
**Phase:** Phase 1
**Priority:** Nice-to-have

**What it does:** `⌘K`/`Ctrl+K` terminal-style command bar to jump to a benefit or member.

**How it works:** Standard command-palette pattern; opens a search overlay, filters against mock data.

**Dependencies:** None. First feature cut if Phase 1 time is short.

---

## Deferred / Future Features
- **Benefit Obituary Generator** — deliberately dropped, not deferred for later. A dryly-funny writeup for expired benefits directly contradicts this product's own design principle ("precision over friendliness, earn credibility before a word of copy" — `design.md` §1). Flippant copy about real lost insurance/travel value is a tonal liability on a financial-services product, not a delight moment. Would need the underlying design principle revisited before this is reconsidered.
- **Checkout-time capture extension** — see Feature 14 / Phase 4. Not dropped, just not scheduled until Phase 2 dependencies exist.
