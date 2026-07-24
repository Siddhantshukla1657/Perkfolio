# Perkfolio

> **Auditable Unclaimed Benefit Portfolio & Mismatch Analytics Terminal**

Perkfolio turns a credit card member's unused benefits into a live, always-current portfolio of unclaimed value — classified by why it went unclaimed, with every number traceable back to the source transaction and Guide to Benefits clause.

---

## Technical Overview

Perkfolio addresses the structural opacity of bundled card protections (rental car collision waivers, phone damage coverage, travel credits, return protection, purchase protection). Card members pay annual fees for entitlements buried across T&C documents, while card issuers lack visibility into whether underutilization stems from poor awareness, claim friction, or structural preference mismatch.

Perkfolio solves this through a dual-interface architecture:
1. **Card Member Dashboard**: A financial trading terminal rendering unclaimed value ranked by urgency, complete with receipt-tape trace modals and actionable nudge cards.
2. **Issuer Analytics Terminal**: A aggregate BI view categorizing structural product mismatches versus communication gaps to inform card product redesign.

---

## Core Architectural Guarantees (Phase 1)

- **Zero External Network Dependencies**: Phase 1 operates 100% client-side against a versioned mock dataset. Transaction updates run via a pure JavaScript classifier mirror with `<200ms` highlight-flash state transitions.
- **100% Traceability Coverage**: Every dollar figure in the application maps to a pre-authored 3-step audit trail (`Source Transaction` &rarr; `Entitlement Rule Match` &rarr; `Guide to Benefits T&C Clause`).
- **Deterministic Rules Pass**: Entitlement classifications are strictly computed via rule definitions (PRD §7.1.2) — LLM services (introduced in Phase 2) generate explanation text only and never determine classification buckets.
- **Strict SVG Vector Standard**: 100% vector SVG icons and paths — zero emoji usage across code, markup, or assets.

---

## Features

### 1. Card Member Dashboard
- **Glassmorphic Portfolio Hero**: Live aggregate total unclaimed value counter, actionable nudge count badge, and audit parity status indicator.
- **Uniform Glass Card Grid**: 3-column responsive grid featuring category badges, classification pill tags, large dollar figures, and visual usage progress bars (Used vs Allocated).
- **Options-Chain Detail Table**: Dense financial view displaying Allocated Value, Used Value, Unclaimed Loss, Days to Expiry, and direct Trace triggers.
- **Filter Bar**: Quick filter tabs for `All Benefits`, `Unaware`, `Near-miss`, and `Mismatched`.

### 2. Receipt Tape Trace Modal
- **Glass Blur Backdrop**: Backdrop filter blur (`backdrop-filter: blur(20px)`) overlay with perforated top/bottom borders.
- **Unspooling Audit Tape**: Step-by-step unrolling reveal of raw transaction JSON, matched rule logic, and exact Guide to Benefits clause references.
- **Accessibility**: Keyboard navigable (`Esc` to dismiss) with linear text fallbacks for screen readers.

### 3. Nudge Cards
- **Targeted Action**: Attached exclusively to *Unaware* and *Near-miss* benefits (suppressed on *Mismatched* to prevent alert fatigue).
- **Countdown Deadline**: Live days-remaining indicator with direct action trigger.
- **Inline Claim Resolution**: Resolves claims in place without navigating away from the dashboard.

### 4. Simulated Live Transaction Flow
- **Scenario Launcher**: Pre-configured synthetic test transactions (Airline Booking, Rental Car Debit Mismatch, Late Notice Screen Repair).
- **Client Classifier Mirror**: Evaluates synthetic transactions client-side, updates local React state, flashes affected heatmap cards, and injects nudges instantly.

### 5. Issuer Mismatch Analytics
- **BI Terminal Theme**: High-contrast, analytical layout (`#0b0f17`).
- **Summary Cards**: Unclaimed totals, mismatch rates, and top categories across card tiers (Vanguard Reserve Black, Corporate Platinum, Preferred Gold).
- **Distribution Charts**: Horizontal bar charts displaying structural mismatch vs awareness breakdown by category.
- **Root Cause Table**: Detailed breakdown identifying structural product mismatches vs filing friction.

### 6. Terminal Command Palette (`⌘K` / `Ctrl+K`)
- Rapid keyboard search to jump between views or select specific benefits.

---

## Deterministic Classifier Rules (PRD §7.1.2)

Every entitlement is classified into exactly one of three buckets:

| Classification | Rule Trigger Criteria | System Routing / Action |
|---|---|---|
| **Unaware** | Zero historical claim events despite eligible transactions in history. | Generates member Nudge card + statement credit flow. |
| **Near-miss** | Transaction was eligible but failed on **exactly 1 dimension** (wrong payment method/card used, OR claim notice window lapsed by &le;7 days). | Generates urgent member Nudge card for secondary claim filing or late notice exception. |
| **Mismatched** | Eligible-but-unclaimed transactions across **2 or more consecutive entitlement periods**. | Suppresses member Nudge; routes aggregate signal to Issuer Redesign Analytics. |

---

## Design System & Token Architecture

The design language follows a financial trading terminal aesthetic (`docs/design.md`):

- **Background Mesh**: Deep obsidian base `#06090e` with ambient radial glow spheres.
- **Glassmorphism**: Translucent panels (`backdrop-filter: blur(20px) saturate(180%)`, `border: 1px solid rgba(255, 255, 255, 0.12)`).
- **Color Palette**:
  - **Unaware**: Cyan `#38BDF8` (`rgba(56, 189, 248, 0.12)`)
  - **Mismatched**: Amber `#FBBF24` (`rgba(251, 191, 36, 0.12)`)
  - **Near-miss**: Coral-red `#F87171` (`rgba(248, 113, 113, 0.12)`)
  - **Claimed**: Emerald `#34D399` (`rgba(52, 211, 153, 0.12)`)
- **Typography**: `IBM Plex Mono` / `JetBrains Mono` for numbers, dates, IDs, and code blocks; `Inter` for headings.

---

## Project Structure

```text
Perkfolio/
├── docs/                        # Architecture & Product Specifications
│   ├── architecture.md          # System design & API schemas
│   ├── design.md                # Design system tokens & UX specifications
│   ├── feature.md               # Detailed feature requirements
│   ├── phases.md                # Phase 1-4 roadmap
│   ├── prd.md                   # Product requirements & classifier logic
│   └── todo.md                  # Task tracking
├── src/
│   ├── components/              # React Glassmorphic Components
│   │   ├── BenefitCard.tsx      # Uniform glass card grid item
│   │   ├── BenefitDetailRow.tsx # Options-chain table row
│   │   ├── CommandPalette.tsx   # ⌘K Command palette overlay
│   │   ├── Header.tsx           # Top navigation & view switcher
│   │   ├── HeatMap.tsx          # Member portfolio view & grid container
│   │   ├── IssuerView.tsx       # Issuer mismatch analytics terminal
│   │   ├── NudgeCard.tsx        # Actionable nudge component
│   │   ├── SimulateTransactionPanel.tsx # Live simulation modal
│   │   ├── Toast.tsx            # Feedback toast notification
│   │   └── TraceModal.tsx       # Receipt tape trace modal
│   ├── data/
│   │   └── mockData.ts          # Hand-authored mock dataset & scenarios
│   ├── styles/
│   │   └── tokens.css           # Design tokens
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── utils/
│   │   ├── classifier.ts        # Pure JS classifier mirror
│   │   └── helpers.ts           # Formatting & utility functions
│   ├── App.tsx                  # Main React application & ambient glow
│   ├── index.css                # Global glassmorphism styles & animations
│   └── main.tsx                 # Application entry point
├── index.html                   # HTML entry point with SVG favicon & Google Fonts
├── package.json                 # Dependencies & build scripts
├── tsconfig.json                # TypeScript configuration
└── vite.config.ts               # Vite bundler configuration
```

---

## Development & Build Commands

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### Installation
```bash
npm install
```

### Start Local Development Server
```bash
npm run dev
```
Access the application locally at `http://localhost:5173`.

### Production Build & Type Check
```bash
npm run build
```
Executes `tsc -b` for type verification followed by Vite static bundle compilation into `dist/`.

---

## Roadmap

| Phase | Milestone | Deliverable | Status |
|---|---|---|---|
| **Phase 1** | Frontend Demo | Full member & issuer UI running end-to-end on hand-authored mock data, zero network calls. | **Completed** |
| **Phase 2** | Real Backend Pipeline | Entitlement mapper, valuation engine, Python rules pass, Postgres schema, LLM explanation service. | Post-Hackathon |
| **Phase 3** | Real-Time Infrastructure | WebSocket pipeline pushing live valuation updates; live issuer aggregate backend endpoints. | Scheduled |
| **Phase 4** | Prevention Layer | Checkout-time capture browser extension scanning merchant DOMs for pre-fill eligibility. | Stretch / Future |

---

## License

MIT License. Developed for the Perkfolio Benefit Intelligence Platform.
