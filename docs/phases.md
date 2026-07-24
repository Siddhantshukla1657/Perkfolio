# Perkfolio — Phases

> **Status:** Draft | **Last updated:** July 24, 2026

## Roadmap Summary
| Phase | Name | Goal | Target duration |
|---|---|---|---|
| Phase 1 | Frontend Demo | Full member + issuer UI running end-to-end against hand-authored mock data, zero backend dependency | ~24-30 hrs (hackathon window) |
| Phase 2 | Real Backend Pipeline | Replace mock data with a real entitlement mapper, valuation engine, deterministic classifier, and traceability layer | Post-hackathon, next build cycle |
| Phase 3 | Real-Time Layer & Live Issuer Data | Replace Phase 1's local-state simulation with a real WebSocket pipeline; wire the issuer view to live aggregates | Follow-on cycle |
| Phase 4 | Prevention Layer (Stretch) | Checkout-time capture extension, built as new work informed by prior extension architecture | Future / not currently scheduled |

---

## Phase 1: Frontend Demo
**Goal:** A fully built, fully navigable member dashboard and issuer view running entirely on hand-authored mock data, with a locally simulated "live transaction" moment that requires no network call — this is the demo deliverable, and it should stand on its own with no caveats about "the backend isn't done yet."

**Scope:**
- Portfolio heat map (treemap, urgency sort, all states) — highest polish priority, validated against the real mock dataset
- Benefit detail row (options-chain style)
- Trace chain modal, with a pre-authored complete chain on every mock benefit
- Nudge card (Unaware/Near-miss only)
- Issuer mismatch view, rendered from a static pre-aggregated mock summary
- Simulated live transaction flow: local state update + JS classifier mirror + heat map re-render + nudge generation
- Classifier rules implemented as a small pure JS function per PRD 7.1.2, used both to label the mock dataset up front and to run live during the simulation
- Accessibility: keyboard navigation, ARIA roles, contrast verification — implemented, not deferred
- Hand-authored mock dataset, including deliberately constructed Near-miss and Mismatched cases (not randomly generated)

**Out of scope for this phase:**
- Any backend, database, or API layer
- Any real LLM calls (explanation text, if shown, is hand-written for the mock dataset)
- Real WebSocket / real-time infrastructure
- Checkout-time capture extension
- Benefit Obituary Generator (cut — see `feature.md` Deferred)
- Command palette (nice-to-have, cut first if time is short)

**Deliverables:**
- Working React app, deployable as a static build
- Hand-authored mock dataset (JSON) covering all three classification buckets with realistic Near-miss cases
- Demo script that never depends on network availability

**Dependencies:** None — this phase is designed to have zero external dependencies.

**Exit criteria:**
- Every screen in `design.md` §3.1–3.5 is built and navigable
- 100% of mock benefits have a complete, clickable trace chain
- The simulate flow runs correctly with zero network calls
- Classifier mirror produces the same label as the hand-labeled ground truth for every mock record
- Heat map layout has been checked against the full mock dataset's category count (resolves the open design question, doesn't defer it)

---

## Phase 2: Real Backend Pipeline
**Goal:** Replace the Phase 1 mock dataset with a real pipeline that computes the same outputs from real (or realistic synthetic) transaction data.

**Scope:**
- Entitlement mapper (batch job against synthetic transaction set)
- Valuation engine (allocated vs. used value, handling caps/percentage-based protection)
- Classifier ported from the Phase 1 JS mirror to a Python rules pass, using the identical rule definitions from PRD 7.1.2
- Traceability layer: chain attached at generation time, not reconstructed after the fact
- LLM explanation service wired to classifier output, with a cached-fallback path
- Postgres schema matching `architecture.md` §5

**Out of scope for this phase:**
- Real-time / WebSocket layer (still Phase 3)
- Issuer view remains on the Phase 1 static summary until Phase 3, unless capacity allows an early wire-up

**Deliverables:**
- Working API per `architecture.md` §6
- Classifier parity test: JS mirror and Python implementation must agree on every mock record

**Dependencies:** Phase 1 mock dataset (used as the ground-truth test set for the new pipeline).

**Exit criteria:** A member's full unclaimed-value figure is computable from the real pipeline and matches Phase 1's hand-labeled figures for the same mock members; every figure has a traceable source chain generated at write time, not backfilled.

---

## Phase 3: Real-Time Layer & Live Issuer Data
**Goal:** Replace the Phase 1 local-state simulation with a real WebSocket-driven pipeline, and wire the issuer view to live aggregated data.

**Scope:**
- WebSocket layer pushing valuation/classification updates to the frontend
- `/api/transactions/simulate` endpoint replacing the Phase 1 local trigger
- Issuer mismatch view wired to `/api/issuer/mismatch-summary`
- Fallback UX for WebSocket disconnect (stale-data banner, manual refresh) — already speced in `design.md` §8, implemented here

**Out of scope for this phase:** Checkout extension.

**Deliverables:** Live demo path that mirrors the Phase 1 simulated flow visually but is backed by a real pipeline end to end.

**Dependencies:** Phase 2 backend must be stable first — this phase should not be attempted while the pipeline itself is still being validated.

**Exit criteria:** Dashboard update latency under 2 seconds after a real simulated transaction; disconnect/reconnect handled without blanking the screen.

---

## Phase 4: Prevention Layer (Stretch, Future)
**Goal:** Catch an eligible purchase at checkout, before the claim window opens, rather than reporting on it afterward.

**Scope:**
- Checkout-page DOM scanning for eligible merchant/category matches
- Inline toast/banner with a "pre-fill claim" action
- New build scoped from scratch — informed by, but not a direct reuse of, prior extension work (see `architecture.md` §10)

**Out of scope for this phase:** N/A — this is itself the stretch scope.

**Dependencies:** Phase 2 real entitlement matching must exist for this to have anything real to check eligibility against.

**Exit criteria:** Not currently defined — this phase is not scheduled and should only be scoped in detail once Phases 1–3 are stable.

---

## Future / Not Yet Scheduled
- Checkout-time capture extension — see Phase 4.
- **Benefit Obituary Generator — deliberately dropped, not deferred.** It contradicts the product's own design principle (precision/credibility over friendliness) and should not be resurrected without revisiting that principle first. See `feature.md` Deferred section for the full reasoning.
- Command palette (`⌘K`) — nice-to-have, only if Phase 1 has spare time.
