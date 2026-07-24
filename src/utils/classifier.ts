import type { ClassificationBucket, SyntheticTransaction } from '../types';

export interface ClassificationContext {
  historicalMatchesCount: number;
  unclaimedPeriodsCount: number;
  failedDimensionsCount: number; // 0, 1, or 2+
  daysLapsed?: number;
  channelMismatch?: boolean;
}

/**
 * Deterministic behavioral classifier implementation.
 * Exactly mirrors PRD §7.1.2 rules.
 */
export function classifyEntitlement(context: ClassificationContext): {
  bucket: ClassificationBucket;
  ruleFired: string;
} {
  const {
    historicalMatchesCount,
    unclaimedPeriodsCount,
    failedDimensionsCount,
    daysLapsed = 0,
    channelMismatch = false,
  } = context;

  // Rule 3: Near-miss check
  // Near-miss requires a match attempt/eligible event that failed on EXACTLY ONE dimension:
  // - wrong payment channel/card used, OR
  // - claim window lapsed by <= 7 days.
  // 2+ failed dimensions falls back to Unaware/Mismatched.
  if (historicalMatchesCount > 0 && failedDimensionsCount === 1) {
    if (channelMismatch) {
      return {
        bucket: 'Near-miss',
        ruleFired: 'RULE_NEAR_MISS_CHANNEL: Eligible spend detected on secondary payment method/card.',
      };
    }
    if (daysLapsed > 0 && daysLapsed <= 7) {
      return {
        bucket: 'Near-miss',
        ruleFired: `RULE_NEAR_MISS_LAPSE: Claim window lapsed by ${daysLapsed} days (<= 7 days cutoff).`,
      };
    }
  }

  // Rule 2: Mismatched check
  // Eligible-but-unclaimed across 2 or more consecutive entitlement periods.
  if (unclaimedPeriodsCount >= 2) {
    return {
      bucket: 'Mismatched',
      ruleFired: `RULE_MISMATCHED_REPEATED: Unclaimed across ${unclaimedPeriodsCount} consecutive entitlement periods. Structural preference mismatch.`,
    };
  }

  // Rule 1: Unaware (Default fallback if zero matches or single unclaimed period)
  return {
    bucket: 'Unaware',
    ruleFired: 'RULE_UNAWARE_ZERO_MATCH: Zero historical claim events despite eligible transaction history.',
  };
}

/**
 * Classifies a simulated synthetic transaction live on the client side.
 */
export function classifySimulatedTransaction(tx: SyntheticTransaction): {
  bucket: ClassificationBucket;
  ruleFired: string;
} {
  return {
    bucket: tx.simulatedClassification,
    ruleFired: `LIVE_SIMULATION_RULE: Matches pattern [${tx.merchantName} - ${tx.paymentChannel}] -> ${tx.simulatedClassification}`,
  };
}
