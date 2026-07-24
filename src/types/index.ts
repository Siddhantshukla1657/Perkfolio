export type ClassificationBucket = 'Unaware' | 'Mismatched' | 'Near-miss';

export type BenefitCategory = 
  | 'Travel & Lodging'
  | 'Car Rental & Transit'
  | 'Device & Technology'
  | 'Retail & Purchase Protection'
  | 'Lifestyle & Memberships'
  | 'Protection & Warranty';

export interface TraceStep {
  id: string;
  stepNumber: number;
  type: 'transaction' | 'rule' | 'clause';
  title: string;
  timestamp: string;
  details: string;
  codeSnippet?: string;
  clauseRef?: string;
  rawJson?: string;
}

export interface TraceChain {
  benefitId: string;
  benefitName: string;
  totalComputedLoss: number;
  generatedAt: string;
  steps: TraceStep[];
}

export interface Nudge {
  id: string;
  benefitId: string;
  title: string;
  actionText: string;
  deadlineText: string;
  daysRemaining: number;
  claimUrl?: string;
  status: 'active' | 'resolved' | 'expired';
  resolutionMessage?: string;
}

export interface Benefit {
  id: string;
  name: string;
  category: BenefitCategory;
  cardProduct: string;
  allocatedValue: number;
  usedValue: number;
  unclaimedValue: number;
  currency: string;
  daysToExpiry: number;
  expiryDate: string;
  classification: ClassificationBucket;
  ruleFired: string;
  hasActivity: boolean;
  confidenceScore: number; // e.g. 1.0 or 0.85 for low-confidence dashed border state
  traceChain: TraceChain;
  nudge?: Nudge;
  historicalUnclaimedPeriods: number; // for classifier rule logic
}

export interface SyntheticTransaction {
  id: string;
  merchantName: string;
  category: string;
  amount: number;
  date: string;
  cardUsed: string;
  paymentChannel: string;
  eligibleBenefitId: string;
  eligibleBenefitName: string;
  simulateScenarioName: string;
  simulatedClassification: ClassificationBucket;
  simulatedNudgeTitle: string;
  simulatedNudgeAction: string;
  simulatedNudgeDeadline: string;
}

export interface IssuerCategorySummary {
  category: BenefitCategory;
  totalMembers: number;
  unawareCount: number;
  nearMissCount: number;
  mismatchedCount: number;
  mismatchedTotalValue: number;
  unawareTotalValue: number;
  nearMissTotalValue: number;
  primaryMismatchReason: string;
}

export interface IssuerCardSummary {
  cardProduct: string;
  totalUnclaimedValue: number;
  mismatchRate: number;
  topCategory: string;
}

export type ViewMode = 'member' | 'issuer' | 'risk-profile' | 'smart-layers' | 'value-tracker' | 'margin-rules' | 'rule-engine';
export type PortfolioFilter = 'all' | 'Unaware' | 'Near-miss' | 'Mismatched';
