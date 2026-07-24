# Perkfolio — Architecture

> **Status:** Draft | **Last updated:** July 24, 2026

## 1. System Overview
Perkfolio is built in three architectural stages that map directly to the phases in `phases.md`, deliberately decoupled so the highest-risk, most-visible piece (the member dashboard UI) can be built and validated before any backend exists. Phase 1 is a pure frontend application running against a hand-authored local JSON dataset — no server, no database, no external API calls. Phase 2 introduces the real processing pipeline (entitlement mapper, valuation engine, rule-based classifier, traceability construction) behind a real API. Phase 3 replaces the Phase 1 simulated "live update" with an actual WebSocket-driven real-time layer and wires the issuer view to live aggregate data.

This staged approach is itself a fix: the original single-pass plan scheduled a live WebSocket demo as the pitch's centerpiece with no fallback for the pipeline itself failing on stage. Building the UI against static, versioned mock data first removes that dependency entirely for the highest-stakes demo moment.

## 2. Architecture Diagram

### Phase 1 (frontend only)
```mermaid
graph TD
    Mock[Local mock JSON dataset] --> State[React app state]
    State --> Dashboard[Portfolio dashboard]
    State --> Trace[Trace chain modal]
    State --> Issuer[Issuer mismatch view]
    Sim[Simulate button] --> State
```

### Phase 2+ (real pipeline)
```mermaid
graph TD
    Client[React frontend] --> API[Node/Express API]
    API --> Rules[Python rules pass - entitlement mapper, valuation, classifier]
    Rules --> DB[(PostgreSQL)]
    Rules --> LLM[LLM explanation service]
    API --> WS[WebSocket layer]
    WS --> Client
```

## 3. Tech Stack
| Layer | Technology | Rationale |
|---|---|---|
| Frontend (all phases) | React | Fastest path to the trading-terminal-style dashboard; the layer that gets the most polish time |
| Phase 1 data | Static hand-authored JSON, loaded into React state | Removes every network dependency from the highest-visibility demo moment |
| Backend / API (Phase 2+) | Node.js (Express) | Familiar stack, fast to wire REST endpoints against the processing layer |
| Rules & valuation engine (Phase 2+) | Python (pandas) | Entitlement matching and valuation is mostly tabular logic |
| Classification & explanation (Phase 2+) | Deterministic Python rules pass (see PRD 7.1.2) + LLM API for explanation text only | Keeps the classification decision auditable; the LLM never decides a bucket |
| Database (Phase 2+) | PostgreSQL | Entitlements, transactions, and claim events are relational |
| Real-time layer (Phase 3) | WebSocket (Node) | Drives live dashboard updates once a real pipeline exists to push from |
| Checkout extension (future/stretch) | JavaScript, Chrome Extensions API | New build informed by prior extension work, not a direct reuse — see PRD Dependencies |

## 4. Component Breakdown

### 4.1 Portfolio Dashboard (Phase 1)
- **Responsibility:** Render the heat map, detail rows, and urgency sort directly from local mock state.
- **Interfaces:** Reads a static `benefits.json`-shaped mock dataset; no network calls.
- **Depends on:** Mock dataset being hand-labeled with the classifier rules from PRD 7.1.2, not placeholder values.

### 4.2 Trace Chain Modal (Phase 1)
- **Responsibility:** Display the transaction → rule → clause chain for a selected benefit.
- **Interfaces:** Reads a pre-built trace chain embedded per mock benefit record — the chain is authored alongside the mock data, not generated live.
- **Depends on:** Mock dataset including a complete chain object per benefit (no benefit ships without one, to keep the "100% of demo dataset" traceability claim literally true).

### 4.3 Simulated Live Update (Phase 1)
- **Responsibility:** Demonstrate the "prevention, not just reporting" argument without a backend.
- **Mechanics:** A button/action triggers a local state update — a new mock transaction object is appended to React state, the mapper/classifier logic (a small pure JS function mirroring the Phase 2 Python rules) runs against it client-side, and the heat map re-renders with a highlight flash. This is explicitly a simulation of the eventual real pipeline, labeled as such internally — not presented as a live backend call.
- **Depends on:** The classifier rules being implemented identically in this JS mirror and the future Python service, so Phase 2 doesn't silently redefine behavior already demoed.

### 4.4 Entitlement Mapper (Phase 2)
- **Responsibility:** Match real/synthetic transactions against benefit eligibility rules (merchant category, amount thresholds, timing windows, channel).
- **Interfaces:** Batch job for the demo dataset; written to be callable per-transaction later.
- **Depends on:** Benefit rule definitions in the data model (4.6).

### 4.5 Behavioral Classifier (Phase 2)
- **Responsibility:** Apply the deterministic rules from PRD 7.1.2 against matched/unmatched entitlements.
- **Interfaces:** Pure function, input = member's match/claim history for a benefit category, output = one of three labels + the specific rule that fired (for traceability).
- **Depends on:** Entitlement Mapper output.

### 4.6 Traceability Layer (Phase 2)
- **Responsibility:** Attach a pointer chain (transaction id → matched rule id → clause id) to every computed value at generation time, not reconstructed after the fact.
- **Interfaces:** Every Claim Event record carries `source_clause_ref` and `matched_rule` fields populated at write time.

### 4.7 Issuer Mismatch View (Phase 1 static / Phase 3 live)
- **Responsibility:** Aggregate view of mismatch concentration by category.
- **Phase 1:** Renders from a small pre-aggregated mock summary object — no live computation.
- **Phase 3:** Wired to a real `/api/issuer/mismatch-summary` endpoint computing aggregates from actual claim events.

## 5. Data Model
Applies from Phase 2 onward; Phase 1 mock JSON mirrors this shape directly so the transition is a data-source swap, not a schema rewrite.

```mermaid
erDiagram
    MEMBER ||--o{ ENTITLEMENT : holds
    MEMBER ||--o{ TRANSACTION : makes
    BENEFIT ||--o{ ENTITLEMENT : defines
    TRANSACTION ||--o{ MATCH_EVENT : triggers
    BENEFIT ||--o{ MATCH_EVENT : matched_against
    ENTITLEMENT ||--o{ CLAIM_EVENT : produces
    CLAIM_EVENT ||--o| NUDGE : may_generate
    MEMBER {
        string id
        string name
        string card_product
    }
    BENEFIT {
        string id
        string name
        string category
        string value_type
        float defined_value
    }
    CLAIM_EVENT {
        string id
        string status
        string classification
        float computed_loss_value
        string source_clause_ref
    }
```

## 6. API Design (Phase 2+ — none in Phase 1)
| Method | Endpoint | Purpose | Auth required |
|---|---|---|---|
| GET | /api/members/:id/portfolio | Full benefit portfolio for a member | Yes |
| GET | /api/claim-events/:id/trace | Full traceability chain for one computed figure | Yes |
| GET | /api/issuer/mismatch-summary | Aggregate mismatch classifications across the member base | Yes |
| POST | /api/transactions/simulate | Feed a new synthetic transaction into the real pipeline (replaces the Phase 1 local simulation) | Yes |
| GET | /api/members/:id/nudges | Pending nudges for Unaware/Near-miss classifications | Yes |

## 7. Infrastructure & Deployment
- Phase 1: static frontend, no hosting requirements beyond a static build (deployable to any static host; no environment variables, no secrets).
- Phase 2+: Node API + Postgres, single environment for demo purposes; staging/prod separation is out of scope until the project moves past prototype status.

## 8. Security Considerations
- Phase 1 has no auth surface and no real user data — mock data only, so this is a non-issue by construction.
- Phase 2+: LLM explanation calls must never receive raw member PII beyond what's needed for the explanation text; API keys handled server-side only, never in the frontend bundle.

## 9. Scalability & Performance
- Phase 1: no load concerns — static data, client-side rendering.
- Phase 3 target: dashboard update latency under 2 seconds after a simulated transaction, once a real WebSocket pipeline exists (this target is deferred out of Phase 1, where it doesn't apply).

## 10. Key Technical Decisions & Tradeoffs
| Decision | Alternatives considered | Why this choice |
|---|---|---|
| Phase 1 ships with zero backend | Build a thin backend early for "authenticity" | A real backend adds a live failure point to the demo for no visible benefit in Phase 1; the UI is what's being validated first |
| Classifier rules defined before any UI copy is written | Leave bucket definitions implicit, refine later | An undefined classifier was the single largest credibility risk identified in review — it has to exist as text before it exists as a nudge or a color on screen |
| Hand-authored mock dataset, not randomly generated | Script-generate synthetic transactions | Random generation reliably fails to produce believable Near-miss cases, which are the hardest and most important bucket to sell |
| Simulated live update via local state, not WebSocket, in Phase 1 | Build the real-time layer first since it's the "centerpiece" | Removes the single point of failure a live network-dependent demo represents; the real WebSocket layer is still built, just in Phase 3 with a real pipeline behind it |

## 11. Open Technical Questions
- [ ] Should the Phase 1 JS classifier mirror and the Phase 2 Python classifier share a specification file (e.g. a JSON rules config) to guarantee they never drift apart?
- [ ] What's the concrete cap on mock benefit categories for Phase 1 before the treemap layout needs pagination — to be answered empirically once the mock dataset is built, not assumed.
