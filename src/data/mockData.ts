import type { Benefit, SyntheticTransaction, IssuerCategorySummary, IssuerCardSummary } from '../types';

export const MOCK_BENEFITS: Benefit[] = [
  {
    id: 'ben-travel-300',
    name: '$300 Annual Travel Credit',
    category: 'Travel & Lodging',
    cardProduct: 'Vanguard Reserve Black',
    allocatedValue: 300,
    usedValue: 0,
    unclaimedValue: 300,
    currency: 'USD',
    daysToExpiry: 45,
    expiryDate: '2026-09-07',
    classification: 'Unaware',
    ruleFired: 'RULE_UNAWARE_ZERO_MATCH: Zero historical claim events despite 4 eligible airline/hotel transactions in 2026.',
    hasActivity: true,
    confidenceScore: 1.0,
    historicalUnclaimedPeriods: 1,
    traceChain: {
      benefitId: 'ben-travel-300',
      benefitName: '$300 Annual Travel Credit',
      totalComputedLoss: 300.00,
      generatedAt: '2026-07-24T12:00:00Z',
      steps: [
        {
          id: 'step-tx-101',
          stepNumber: 1,
          type: 'transaction',
          title: 'Source Transaction',
          timestamp: '2026-06-12 14:32:01 UTC',
          details: 'DELTA AIR LINES 00628491 - $342.50 (Merchant Code 3058 / Passenger Railway/Airline)',
          rawJson: `{\n  "tx_id": "tx_dl_8849102",\n  "merchant": "DELTA AIR LINES",\n  "mcc": 3058,\n  "amount": 342.50,\n  "card_last4": "8812"\n}`
        },
        {
          id: 'step-rule-102',
          stepNumber: 2,
          type: 'rule',
          title: 'Entitlement Rule Match',
          timestamp: '2026-06-12 14:32:02 UTC',
          details: 'Rule TRV-001 (Annual Travel Statement Credit): MCC 3058 matches category [Passenger Airline], Amount $342.50 >= Annual Cap $300.00.',
          codeSnippet: `IF tx.mcc IN [3000..3299, 4511] AND entitlement.available > 0 THEN\n  MATCH_ENTITLEMENT(benefit_id: "ben-travel-300", value: 300.00)\nEND`
        },
        {
          id: 'step-clause-103',
          stepNumber: 3,
          type: 'clause',
          title: 'Guide to Benefits T&C Clause',
          timestamp: '2026-06-12 14:32:02 UTC',
          details: 'Section 14.b (Statement Credit Terms): "Card Member receives up to $300 per calendar year in statement credits for qualifying travel purchases charged to the Account."',
          clauseRef: 'Guide to Benefits (2026 ed.), p. 41, §14.b'
        }
      ]
    },
    nudge: {
      id: 'ndg-travel-300',
      benefitId: 'ben-travel-300',
      title: 'Unclaimed Delta Air Lines Purchase ($300.00)',
      actionText: 'Attach recent Delta e-ticket invoice to auto-credit $300 to your account statement.',
      deadlineText: 'Claim window closes in 45 days (Sep 7, 2026)',
      daysRemaining: 45,
      status: 'active',
    }
  },
  {
    id: 'ben-car-750',
    name: 'Rental Car Collision Damage Waiver',
    category: 'Car Rental & Transit',
    cardProduct: 'Vanguard Reserve Black',
    allocatedValue: 750,
    usedValue: 0,
    unclaimedValue: 750,
    currency: 'USD',
    daysToExpiry: 12,
    expiryDate: '2026-08-05',
    classification: 'Near-miss',
    ruleFired: 'RULE_NEAR_MISS_CHANNEL: Eligible rental at Hertz ($420.00) paid via secondary debit card instead of primary card.',
    hasActivity: true,
    confidenceScore: 1.0,
    historicalUnclaimedPeriods: 1,
    traceChain: {
      benefitId: 'ben-car-750',
      benefitName: 'Rental Car Collision Damage Waiver',
      totalComputedLoss: 750.00,
      generatedAt: '2026-07-24T12:00:00Z',
      steps: [
        {
          id: 'step-tx-201',
          stepNumber: 1,
          type: 'transaction',
          title: 'Source Transaction',
          timestamp: '2026-07-01 09:14:22 UTC',
          details: 'HERTZ RENT-A-CAR #4092 - $420.00 (Merchant Code 3351 / Car Rental)',
          rawJson: `{\n  "tx_id": "tx_hz_991204",\n  "merchant": "HERTZ RENT-A-CAR",\n  "mcc": 3351,\n  "amount": 420.00,\n  "payment_method": "Linked Debit Card *1094"\n}`
        },
        {
          id: 'step-rule-202',
          stepNumber: 2,
          type: 'rule',
          title: 'Entitlement Rule Match & Condition Audit',
          timestamp: '2026-07-01 09:14:23 UTC',
          details: 'Rule CAR-004: Merchant MCC 3351 matches [Rental Car]. Failed Condition: Payment initiated on linked Debit Card *1094 instead of Primary Card *8812 (Single Dimension Fail).',
          codeSnippet: `CHECK payment.card_id == account.primary_card\nRESULT: FAIL (Dimension 1 of 1: Payment Method Mismatch)\nCLASSIFICATION: NEAR_MISS`
        },
        {
          id: 'step-clause-203',
          stepNumber: 3,
          type: 'clause',
          title: 'Guide to Benefits T&C Clause',
          timestamp: '2026-07-01 09:14:23 UTC',
          details: 'Section 8.a (Collision Damage Coverage): "Coverage is primary when rental transaction is charged in full to the Card Member\'s Primary Account. Secondary coverage applies if initiated via linked checking card within 45 days of rental."',
          clauseRef: 'Guide to Benefits (2026 ed.), p. 28, §8.a'
        }
      ]
    },
    nudge: {
      id: 'ndg-car-750',
      benefitId: 'ben-car-750',
      title: 'Secondary Rental Car Coverage Available ($750 max)',
      actionText: 'Submit Hertz rental agreement copy to initiate secondary damage waiver claim before deadline.',
      deadlineText: 'Urgent — 12 days remaining to submit claim (Aug 5, 2026)',
      daysRemaining: 12,
      status: 'active',
    }
  },
  {
    id: 'ben-phone-800',
    name: 'Cell Phone Protection Plan',
    category: 'Device & Technology',
    cardProduct: 'Vanguard Reserve Black',
    allocatedValue: 800,
    usedValue: 0,
    unclaimedValue: 800,
    currency: 'USD',
    daysToExpiry: 8,
    expiryDate: '2026-08-01',
    classification: 'Near-miss',
    ruleFired: 'RULE_NEAR_MISS_LAPSE: Apple Store screen repair invoice ($329.00) submitted 9 days post-incident (exceeding 7-day initial notice window by 2 days).',
    hasActivity: true,
    confidenceScore: 0.85, // Low-confidence dashed border state demo
    historicalUnclaimedPeriods: 1,
    traceChain: {
      benefitId: 'ben-phone-800',
      benefitName: 'Cell Phone Protection Plan',
      totalComputedLoss: 800.00,
      generatedAt: '2026-07-24T12:00:00Z',
      steps: [
        {
          id: 'step-tx-301',
          stepNumber: 1,
          type: 'transaction',
          title: 'Source Transaction',
          timestamp: '2026-07-15 16:45:10 UTC',
          details: 'APPLE STORE #R142 SAN FRANCISCO - $329.00 (Merchant Code 5732 / Electronics)',
          rawJson: `{\n  "tx_id": "tx_ap_440192",\n  "merchant": "APPLE STORE",\n  "item": "iPhone 15 Pro Max Screen Replacement",\n  "amount": 329.00,\n  "service_date": "2026-07-06"\n}`
        },
        {
          id: 'step-rule-302',
          stepNumber: 2,
          type: 'rule',
          title: 'Entitlement Rule Audit',
          timestamp: '2026-07-15 16:45:11 UTC',
          details: 'Rule DEV-002: Wireless bill paid on primary card (Verified). Notice Window Audit: Incident Date July 6, Filing Date July 15 (9 days elapsed > 7 days standard cutoff). Single Dimension Lapse (2 days).',
          codeSnippet: `DELTA_DAYS = filing_date - incident_date // 9 days\nIF DELTA_DAYS > 7 AND DELTA_DAYS <= 14 THEN\n  CLASSIFICATION: NEAR_MISS (Eligible for late filing exception)\nEND`
        },
        {
          id: 'step-clause-303',
          stepNumber: 3,
          type: 'clause',
          title: 'Guide to Benefits T&C Clause',
          timestamp: '2026-07-15 16:45:11 UTC',
          details: 'Section 19.c (Notice of Claim): "Written notice of claim must be given within 7 days after occurrence. Notice received between 8 and 14 days requires proof of repair invoice upload for administrative approval."',
          clauseRef: 'Guide to Benefits (2026 ed.), p. 54, §19.c'
        }
      ]
    },
    nudge: {
      id: 'ndg-phone-800',
      benefitId: 'ben-phone-800',
      title: 'File Late Notice Exception for Apple Store Repair ($329.00)',
      actionText: 'Click to submit Apple Store repair receipt under §19.c late-notice waiver clause.',
      deadlineText: 'Exception window expires in 8 days (Aug 1, 2026)',
      daysRemaining: 8,
      status: 'active',
    }
  },
  {
    id: 'ben-return-250',
    name: 'Return Protection ($250 / item)',
    category: 'Retail & Purchase Protection',
    cardProduct: 'Vanguard Reserve Black',
    allocatedValue: 250,
    usedValue: 0,
    unclaimedValue: 250,
    currency: 'USD',
    daysToExpiry: 90,
    expiryDate: '2026-10-22',
    classification: 'Mismatched',
    ruleFired: 'RULE_MISMATCHED_REPEATED: Eligible-but-unclaimed across 3 consecutive entitlement periods (2024, 2025, 2026). Member repeatedly makes non-refundable apparel purchases without filing claims.',
    hasActivity: true,
    confidenceScore: 1.0,
    historicalUnclaimedPeriods: 3,
    traceChain: {
      benefitId: 'ben-return-250',
      benefitName: 'Return Protection ($250 / item)',
      totalComputedLoss: 250.00,
      generatedAt: '2026-07-24T12:00:00Z',
      steps: [
        {
          id: 'step-tx-401',
          stepNumber: 1,
          type: 'transaction',
          title: 'Source Transaction',
          timestamp: '2026-05-18 11:20:00 UTC',
          details: 'SSENSE MONTREAL - $210.00 (Merchant Code 5651 / Apparel / Final Sale)',
          rawJson: `{\n  "tx_id": "tx_ss_33091",\n  "merchant": "SSENSE",\n  "amount": 210.00,\n  "return_policy": "Final Sale / No Merchant Returns"\n}`
        },
        {
          id: 'step-rule-402',
          stepNumber: 2,
          type: 'rule',
          title: 'Entitlement Rule Audit',
          timestamp: '2026-05-18 11:20:01 UTC',
          details: 'Rule RET-003: Item refused by merchant within 90 days. History Audit: Member had 5 similar non-returnable apparel purchases in 2024–2026 with 0 claims filed across 3 consecutive annual periods.',
          codeSnippet: `UNCLAIMED_PERIODS = count_unclaimed_annual_cycles()\nIF UNCLAIMED_PERIODS >= 2 THEN\n  CLASSIFICATION: MISMATCHED (Structural habit mismatch - suppress member nudge, route to Issuer redesign signal)\nEND`
        },
        {
          id: 'step-clause-403',
          stepNumber: 3,
          type: 'clause',
          title: 'Guide to Benefits T&C Clause',
          timestamp: '2026-05-18 11:20:01 UTC',
          details: 'Section 22.d (Return Protection Terms): "If merchant refuses to accept an eligible item returned within 90 days of purchase, Benefit Administrator will reimburse up to $250 per item."',
          clauseRef: 'Guide to Benefits (2026 ed.), p. 62, §22.d'
        }
      ]
    }
    // Note: No nudge property because Mismatched benefits NEVER get member nudges per PRD §7.1.4
  },
  {
    id: 'ben-global-100',
    name: 'Global Entry / TSA PreCheck Credit',
    category: 'Lifestyle & Memberships',
    cardProduct: 'Vanguard Reserve Black',
    allocatedValue: 100,
    usedValue: 0,
    unclaimedValue: 100,
    currency: 'USD',
    daysToExpiry: 120,
    expiryDate: '2026-11-21',
    classification: 'Mismatched',
    ruleFired: 'RULE_MISMATCHED_REPEATED: Unclaimed across 4 consecutive 4-year card renewal cycles. Member holds existing lifetime clearance or doesn\'t travel internationally.',
    hasActivity: true,
    confidenceScore: 1.0,
    historicalUnclaimedPeriods: 4,
    traceChain: {
      benefitId: 'ben-global-100',
      benefitName: 'Global Entry / TSA PreCheck Credit',
      totalComputedLoss: 100.00,
      generatedAt: '2026-07-24T12:00:00Z',
      steps: [
        {
          id: 'step-tx-501',
          stepNumber: 1,
          type: 'transaction',
          title: 'Source Transaction Audit',
          timestamp: '2026-01-01 00:00:00 UTC',
          details: 'NO ELIGIBLE CBP / DHS TRANSACTION DETECTED IN CURRENT CYCLE',
          rawJson: `{\n  "benefit_code": "GLOBAL_ENTRY_100",\n  "cycle_length_years": 4,\n  "current_cycle_claimed": false\n}`
        },
        {
          id: 'step-rule-502',
          stepNumber: 2,
          type: 'rule',
          title: 'Entitlement Rule Audit',
          timestamp: '2026-01-01 00:00:01 UTC',
          details: 'Rule SEC-001: 4-year cycle active. Unclaimed historical cycles: 4 (16 years total tenure).',
          codeSnippet: `IF member.tenure_years > 8 AND claimed_count == 0 THEN\n  CLASSIFICATION: MISMATCHED (Redundant perk for non-international holder)\nEND`
        },
        {
          id: 'step-clause-503',
          stepNumber: 3,
          type: 'clause',
          title: 'Guide to Benefits T&C Clause',
          timestamp: '2026-01-01 00:00:01 UTC',
          details: 'Section 5.f (Government Application Fee Credit): "A statement credit of up to $100 will be applied every 4 years when application fee is charged to the Account."',
          clauseRef: 'Guide to Benefits (2026 ed.), p. 19, §5.f'
        }
      ]
    }
  },
  {
    id: 'ben-purchase-1000',
    name: 'Purchase Protection ($1,000 / occurrence)',
    category: 'Protection & Warranty',
    cardProduct: 'Vanguard Reserve Black',
    allocatedValue: 1000,
    usedValue: 0,
    unclaimedValue: 1000,
    currency: 'USD',
    daysToExpiry: 20,
    expiryDate: '2026-08-13',
    classification: 'Unaware',
    ruleFired: 'RULE_UNAWARE_ZERO_MATCH: Stolen Sony Mirrorless Camera ($1,299.00) purchased on primary card within 90 days. Zero claims filed.',
    hasActivity: true,
    confidenceScore: 1.0,
    historicalUnclaimedPeriods: 1,
    traceChain: {
      benefitId: 'ben-purchase-1000',
      benefitName: 'Purchase Protection ($1,000 / occurrence)',
      totalComputedLoss: 1000.00,
      generatedAt: '2026-07-24T12:00:00Z',
      steps: [
        {
          id: 'step-tx-601',
          stepNumber: 1,
          type: 'transaction',
          title: 'Source Transaction',
          timestamp: '2026-05-30 18:22:04 UTC',
          details: 'B&H PHOTO VIDEO NEW YORK - $1,299.00 (Merchant Code 5946 / Camera Equipment)',
          rawJson: `{\n  "tx_id": "tx_bh_881902",\n  "merchant": "B&H PHOTO VIDEO",\n  "item": "Sony Alpha a7 IV Mirrorless Camera",\n  "amount": 1299.00\n}`
        },
        {
          id: 'step-rule-602',
          stepNumber: 2,
          type: 'rule',
          title: 'Entitlement Rule Audit',
          timestamp: '2026-05-30 18:22:05 UTC',
          details: 'Rule PROT-005: Purchase date May 30, 2026. Within 90-day coverage window. Max limit per claim: $1,000.00.',
          codeSnippet: `DAYS_SINCE_PURCHASE = 55 // <= 90 days\nCOVERAGE_CAP = 1000.00\nCLASSIFICATION: UNAWARE (Member unaware of theft/damage protection on electronics)`
        },
        {
          id: 'step-clause-603',
          stepNumber: 3,
          type: 'clause',
          title: 'Guide to Benefits T&C Clause',
          timestamp: '2026-05-30 18:22:05 UTC',
          details: 'Section 11.a (90-Day Protection): "Covered items stolen or damaged due to covered event within 90 days of purchase are eligible for repair or replacement up to $1,000 per event."',
          clauseRef: 'Guide to Benefits (2026 ed.), p. 34, §11.a'
        }
      ]
    },
    nudge: {
      id: 'ndg-purchase-1000',
      benefitId: 'ben-purchase-1000',
      title: 'Claim Theft / Damage Protection ($1,000.00)',
      actionText: 'Attach police report or repair estimate to claim $1,000 purchase protection credit.',
      deadlineText: '90-day window expires in 20 days (Aug 13, 2026)',
      daysRemaining: 20,
      status: 'active',
    }
  }
];

export const SYNTHETIC_SIMULATION_TRANSACTIONS: SyntheticTransaction[] = [
  {
    id: 'tx-sim-1',
    merchantName: 'UNITED AIRLINES',
    category: 'Travel & Lodging',
    amount: 280.00,
    date: '2026-07-24',
    cardUsed: 'Vanguard Primary *8812',
    paymentChannel: 'Primary Direct Charge',
    eligibleBenefitId: 'ben-travel-300',
    eligibleBenefitName: '$300 Annual Travel Credit',
    simulateScenarioName: 'Book $280 United Airlines Flight (Unaware Match)',
    simulatedClassification: 'Unaware',
    simulatedNudgeTitle: 'New Travel Credit Available ($280.00)',
    simulatedNudgeAction: 'Click to auto-apply $280.00 statement credit for United Airlines flight',
    simulatedNudgeDeadline: 'Claim window closes in 45 days',
  },
  {
    id: 'tx-sim-2',
    merchantName: 'NATIONAL CAR RENTAL',
    category: 'Car Rental & Transit',
    amount: 410.00,
    date: '2026-07-24',
    cardUsed: 'Apple Pay Linked Debit Card *1094',
    paymentChannel: 'Linked Debit / Secondary Channel',
    eligibleBenefitId: 'ben-car-750',
    eligibleBenefitName: 'Rental Car Collision Damage Waiver',
    simulateScenarioName: '$410 National Car Rental via Debit (Near-miss Channel Mismatch)',
    simulatedClassification: 'Near-miss',
    simulatedNudgeTitle: 'Secondary Rental Waiver Match ($410.00)',
    simulatedNudgeAction: 'Submit National Car receipt to claim secondary CDW coverage',
    simulatedNudgeDeadline: 'Urgent — 14 days remaining',
  },
  {
    id: 'tx-sim-3',
    merchantName: 'UBER EATS / DINING',
    category: 'Lifestyle & Memberships',
    amount: 85.00,
    date: '2026-07-24',
    cardUsed: 'Vanguard Primary *8812',
    paymentChannel: 'Primary Direct Charge',
    eligibleBenefitId: 'ben-phone-800',
    eligibleBenefitName: 'Cell Phone Protection Plan',
    simulateScenarioName: 'Submit $180 Phone Glass Repair (Near-miss 8-day Lapse)',
    simulatedClassification: 'Near-miss',
    simulatedNudgeTitle: 'Late-Notice Repair Waiver ($180.00)',
    simulatedNudgeAction: 'File 1-day late notice exception for Phone Glass Repair invoice',
    simulatedNudgeDeadline: 'Exception window closes in 6 days',
  }
];

export const MOCK_ISSUER_CATEGORY_SUMMARY: IssuerCategorySummary[] = [
  {
    category: 'Retail & Purchase Protection',
    totalMembers: 14200,
    unawareCount: 2100,
    nearMissCount: 850,
    mismatchedCount: 6850,
    mismatchedTotalValue: 1712500,
    unawareTotalValue: 525000,
    nearMissTotalValue: 212500,
    primaryMismatchReason: 'Structural habit mismatch: Members buy non-refundable online merchandise but never utilize merchant-refusal claim workflows.',
  },
  {
    category: 'Lifestyle & Memberships',
    totalMembers: 14200,
    unawareCount: 1200,
    nearMissCount: 400,
    mismatchedCount: 8200,
    mismatchedTotalValue: 820000,
    unawareTotalValue: 120000,
    nearMissTotalValue: 40000,
    primaryMismatchReason: 'Redundant entitlement: 57.7% of cardholders possess pre-existing Global Entry credentials through corporate or secondary cards.',
  },
  {
    category: 'Car Rental & Transit',
    totalMembers: 14200,
    unawareCount: 3100,
    nearMissCount: 4800,
    mismatchedCount: 1100,
    mismatchedTotalValue: 825000,
    unawareTotalValue: 2325000,
    nearMissTotalValue: 3600000,
    primaryMismatchReason: 'Channel friction: Cardholders book via third-party aggregators or linked debit cards, triggering primary card exclusion clause.',
  },
  {
    category: 'Travel & Lodging',
    totalMembers: 14200,
    unawareCount: 5400,
    nearMissCount: 1900,
    mismatchedCount: 800,
    mismatchedTotalValue: 240000,
    unawareTotalValue: 1620000,
    nearMissTotalValue: 570000,
    primaryMismatchReason: 'Filing friction: Statement credits require manual receipt submission rather than auto-enrollment at merchant checkout.',
  },
  {
    category: 'Device & Technology',
    totalMembers: 14200,
    unawareCount: 4200,
    nearMissCount: 3900,
    mismatchedCount: 1400,
    mismatchedTotalValue: 1120000,
    unawareTotalValue: 3360000,
    nearMissTotalValue: 3120000,
    primaryMismatchReason: 'Strict notice window: 7-day claim window causes 42% of legitimate phone protection claims to be rejected as near-misses.',
  }
];

export const MOCK_ISSUER_CARD_SUMMARY: IssuerCardSummary[] = [
  {
    cardProduct: 'Vanguard Reserve Black',
    totalUnclaimedValue: 4717500,
    mismatchRate: 54.2,
    topCategory: 'Retail & Purchase Protection',
  },
  {
    cardProduct: 'Vanguard Corporate Platinum',
    totalUnclaimedValue: 2980000,
    mismatchRate: 68.1,
    topCategory: 'Lifestyle & Memberships',
  },
  {
    cardProduct: 'Vanguard Preferred Gold',
    totalUnclaimedValue: 1840000,
    mismatchRate: 38.5,
    topCategory: 'Device & Technology',
  }
];
