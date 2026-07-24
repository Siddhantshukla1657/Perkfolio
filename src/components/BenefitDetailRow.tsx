import type { Benefit } from '../types';
import { formatCurrency, getClassificationCSSClass } from '../utils/helpers';
import { FileSearch, ChevronDown, ChevronUp } from 'lucide-react';
import { NudgeCard } from './NudgeCard';

interface BenefitDetailRowProps {
  benefit: Benefit;
  isExpanded: boolean;
  onToggle: () => void;
  onOpenTrace: (benefitId: string) => void;
  onResolveNudge: (benefitId: string) => void;
}

export function BenefitDetailRow({
  benefit,
  isExpanded,
  onToggle,
  onOpenTrace,
  onResolveNudge,
}: BenefitDetailRowProps) {
  const bucketClass = getClassificationCSSClass(benefit.classification);
  const isUrgent = benefit.daysToExpiry <= 14;

  return (
    <div className="detail-row" role="row">
      <div
        className="detail-row__header"
        onClick={onToggle}
        role="button"
        aria-expanded={isExpanded}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        {/* Benefit name + category */}
        <div>
          <div className="detail-row__name">{benefit.name}</div>
          <div className="detail-row__name-sub">{benefit.category} · {benefit.cardProduct}</div>
        </div>

        {/* Allocated */}
        <div className="detail-row__value">{formatCurrency(benefit.allocatedValue)}</div>

        {/* Used */}
        <div className="detail-row__value detail-row__value--used">
          {formatCurrency(benefit.usedValue)}
        </div>

        {/* Unclaimed */}
        <div className="detail-row__value detail-row__value--unclaimed">
          {formatCurrency(benefit.unclaimedValue)}
        </div>

        {/* Expiry */}
        <div className={`detail-row__expiry ${isUrgent ? 'detail-row__expiry--urgent' : ''}`}>
          {benefit.daysToExpiry}d
        </div>

        {/* Classification tag */}
        <span className={`classification-tag classification-tag--${bucketClass}`}>
          {benefit.classification}
        </span>

        {/* Trace button */}
        <button
          className="detail-row__action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onOpenTrace(benefit.id);
          }}
          aria-label={`View trace chain for ${benefit.name}`}
          title="View trace chain"
        >
          <FileSearch size={14} />
        </button>

        {/* Expand/Collapse */}
        <div style={{ color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center' }}>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </div>

      {/* Expanded: nudge card + rule detail */}
      {isExpanded && (
        <div style={{ borderTop: '1px solid var(--border-hairline)' }}>
          {/* Rule that fired */}
          <div style={{
            padding: 'var(--space-2) var(--space-3)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-tertiary)',
            lineHeight: '1.6',
          }}>
            <span style={{ color: 'var(--text-secondary)' }}>Rule:</span> {benefit.ruleFired}
          </div>

          {/* Nudge (only for Unaware / Near-miss) */}
          {benefit.nudge && (
            <NudgeCard benefit={benefit} onResolve={onResolveNudge} />
          )}
        </div>
      )}
    </div>
  );
}
