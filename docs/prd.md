# Perkfolio — Product Requirements Document

> **Status:** Draft | **Last updated:** July 24, 2026 | **Owner:** Siddhant Shukla

## 1. Overview
Perkfolio turns a card member's unused benefits into a live, always-current portfolio of value that's expiring unclaimed — broken down by why it went unclaimed, with every number traceable back to the transaction and clause that produced it. A behavioral classifier sorts each miss into one of three causes (never knew, doesn't fit their spending, or one step from claiming it), and an issuer-facing view turns the same signal into a product-design input rather than just a member notification.

## 2. Problem Statement
Card members pay for bundled benefits (travel credits, lounge access, purchase protection, extended warranty, return protection) through annual fees and interest margins whether they use them or not. Entitlement rules live scattered across T&C documents nobody rereads, and claiming requires the member to notice eligibility, remember the process, and file within a window that's easy to miss. Issuers have no data trail showing whether a given benefit is badly designed, badly communicated, or simply mismatched to how a member spends — so there's no way to know which of those three problems to fix.

## 3. Goals
- Give card members a single, always-current view of unclaimed benefit value across every category their card offers.
- Explain each miss well enough that the member or issuer knows the next concrete action, not just a dollar figure.
- Make every computed number traceable back to its source transaction and clause.
- Demonstrate a credible path from passive reporting toward active prevention (checkout-time capture), without overstating what's built today.

## 4. Non-Goals
- Not a fraud or dispute detection system — Perkfolio assumes transactions are legitimate and only asks whether entitled benefits were claimed.
- Not a rewards or loyalty points tracker — scope is insurance/protection benefits plus credits, not points/miles.
- Not building real integrations with airlines, insurers, or issuer systems in Phase 1–2 — entitlement rules and transaction data are hand-authored/synthesized.
- Not a production claims-filing workflow — the prototype pre-fills and demonstrates the flow, it doesn't submit anywhere real.
- **Not a real-time system in Phase 1.** The "live update" demo moment is a frontend-only simulated state transition against local mock data, not a WebSocket-backed pipeline. Real-time infrastructure is explicitly deferred to Phase 3 — see `phases.md`. This is a direct fix for the single-point-of-failure risk identified in review: a live demo should never depend on a network round-trip it can't control on stage.
- **Not shipping a joke-writing feature.** The "Benefit Obituary Generator" concept is dropped. It directly contradicts this product's own design principle ("precision over friendliness, earn credibility before a word of copy") — flippant copy on a financial-services product about people losing real insurance/travel value is a tonal liability, not a delight moment. See `feature.md` Deferred section.

## 5. Target Users / Personas
| Persona | Description | Primary need |
|---|---|---|
| Card member | Holds a premium card with several bundled protections, rarely reads the benefits guide | Wants to know, in plain terms, what they're leaving on the table and what to actually do about it |
| Issuer product team | Owns benefit design and renewal messaging | Wants to know whether a benefit is underused because of awareness, poor fit, or a broken claims flow, so they fix the right thing |

## 6. User Stories
- As a card member, I want to see all my unclaimed benefit value in one ranked view, so that I know what's most urgent without reading fine print.
- As a card member, I want to click any dollar figure and see exactly which transaction and clause produced it, so that I trust the number.
- As a card member, I want a concrete next action with a deadline for benefits I simply haven't noticed or nearly claimed, so that I don't lose value I was entitled to.
- As an issuer product team member, I want an aggregate view of which benefits are structurally mismatched to member spending, so that I know which benefits to redesign versus which to just re-communicate.

## 7. Requirements

### 7.1 Functional Requirements
1. The system must display a member's full benefit portfolio sorted by urgency (soonest expiry, weighted by value).
2. The system must classify every unclaimed entitlement into exactly one of: **Unaware**, **Mismatched**, **Near-miss**, using the rule logic defined below — never left undefined at build time.
   - **Unaware**: zero historical Match events exist for this benefit category despite eligible transactions existing in the member's history.
   - **Mismatched**: the benefit category has had eligible-but-unclaimed transactions across **two or more consecutive entitlement periods** — repetition across periods is what distinguishes "doesn't fit how they spend" from simple first-time unawareness. A single unclaimed period is never classified Mismatched.
   - **Near-miss**: a Match event exists (the transaction was eligible) but the claim failed on exactly one dimension — wrong payment channel/card used, or the claim window lapsed by ≤7 days. Two or more failed dimensions falls back to Unaware/Mismatched depending on history, not Near-miss, since "almost right" requires being right on everything but one thing.
3. The system must attach a traceability chain (raw transaction → matched rule → source clause) to every displayed dollar figure. **Scope note (corrects an earlier overclaim):** "100% traceability coverage" means 100% of the demo/synthetic dataset the system was built and tested against — not a general claim about production audit reliability, which has not been validated against messy real-world data.
4. The system must generate a nudge (action + deadline) for Unaware and Near-miss classifications only. Mismatched classifications never get a member-facing nudge — they route to the issuer view instead, to avoid nudging someone toward a benefit that structurally doesn't fit their spending.
5. The system must provide an issuer-facing aggregate view showing mismatch concentration by benefit category, filterable by card product.
6. Phase 1 must demonstrate a "live transaction" moment using locally simulated state changes against mock data — no external network dependency required for the demo to function.

### 7.2 Non-Functional Requirements
- Accessibility: WCAG 2.1 AA target, with actual implementation tasks scheduled in Phase 1 (not deferred as an unscheduled aspiration — see `todo.md`).
- Every classification decision must be deterministic and reproducible from the rules above — the LLM (when introduced in Phase 2) generates explanation text only, never the classification itself.
- Desktop-first is a deliberate scope choice: the information-dense trading-terminal layout does not survive a narrow viewport well. Mobile gets a degraded vertical-list view, not a redesigned experience.

## 8. Success Metrics
| Metric | Target | Timeframe |
|---|---|---|
| Phase 1 demo runs end-to-end with zero external network calls | 100% of scripted demo path | Phase 1 exit |
| Traceability coverage across the hand-authored mock dataset | 100% | Phase 1 exit |
| Classification of mock dataset matches hand-labeled ground truth | 100% (mock data is labeled by the rules above, not inferred) | Phase 1 exit |
| Entitlement match accuracy against synthetic ground truth (Phase 2, real pipeline) | 95%+ | Phase 2 exit |
| Dashboard update latency after a simulated transaction (Phase 3, real WebSocket) | Under 2 seconds | Phase 3 exit |

## 9. Constraints & Assumptions
- Constraint: Phase 1 is scoped to a hackathon-style build window; no backend, no LLM calls, no database.
- Assumption: mock data for Phase 1 is hand-authored, not randomly generated — this is required to produce believable Near-miss cases (a random generator won't naturally produce "right merchant, right category, wrong card" scenarios that read as organic under questioning).
- Assumption: the classifier rules above are a first, defensible version — they are expected to be refined once real transaction data is available in Phase 2, but they are never left unspecified.

## 10. Dependencies
- Phase 1 has no external dependencies by design.
- Phase 2+ depends on an LLM API for explanation-text generation only (cached fallback required — see `architecture.md`).
- Stretch checkout-capture work depends on the existing shipped Chrome extension codebase (Polysh) as a reference architecture, not a direct code reuse — the DOM-scanning problem differs enough from a prompt-injection extension that it should be scoped as new work, not "reuse."

## 11. Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Classifier rules feel arbitrary to a skeptical reviewer | Medium | High | Rules are written down and testable against labeled mock data before any code is written (see Requirement 7.1.2) |
| Treemap heat map layout breaks at realistic category counts | Medium | High | Validated directly in Phase 1 against the full mock dataset, not deferred as an open question |
| Synthetic data reads as fake | Medium | Medium | Hand-author Near-miss and Mismatched cases deliberately; do not randomly generate |
| Scope creep into stretch features eats core build time | Medium | High | Checkout extension and any future delight features are explicitly out of Phase 1 scope |

## 12. Open Questions
- [ ] How many benefit categories should the Phase 1 mock dataset cover — breadth vs. depth tradeoff, to be settled before writing mock data.
- [ ] Should the 7-day Near-miss lapse window be configurable per benefit type, or fixed globally for Phase 1?
- [ ] Does the issuer view ship in Phase 1 at full fidelity, or a simplified static version, given it's tagged Should-have relative to the member dashboard?
