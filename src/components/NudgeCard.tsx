import type { Benefit, ClassificationBucket } from '../types';
import { formatCurrency } from '../utils/helpers';
import { CircleDot, TriangleAlert, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';

interface NudgeCardProps {
  benefit: Benefit;
  onResolve: (benefitId: string) => void;
}

function getBucketIcon(bucket: ClassificationBucket) {
  switch (bucket) {
    case 'Unaware': return <CircleDot size={14} />;
    case 'Near-miss': return <TriangleAlert size={14} />;
    default: return <ShieldAlert size={14} />;
  }
}

export function NudgeCard({ benefit, onResolve }: NudgeCardProps) {
  const nudge = benefit.nudge;
  if (!nudge) return null;

  const cssClass = benefit.classification === 'Near-miss' ? 'near-miss' : 'unaware';

  if (nudge.status === 'resolved') {
    return (
      <div className="nudge nudge--resolved" role="status" aria-live="polite">
        <div className="nudge__resolved-text">
          <CheckCircle2 size={15} style={{ display: 'inline', marginRight: '6px' }} />
          Claim initiated — {formatCurrency(benefit.unclaimedValue)} credit pending review
        </div>
      </div>
    );
  }

  if (nudge.status === 'expired') {
    return (
      <div className="nudge nudge--near-miss" role="alert" style={{ opacity: 0.6 }}>
        <div className="nudge__header">
          <div className="nudge__title" style={{ textDecoration: 'line-through' }}>
            {nudge.title}
          </div>
        </div>
        <div className="nudge__action-text" style={{ fontStyle: 'italic' }}>
          Claim window expired. Benefit moved to expired queue.
        </div>
      </div>
    );
  }

  return (
    <div
      className={`nudge nudge--${cssClass}`}
      role="region"
      aria-label={`Action required: ${nudge.title}`}
    >
      <div className="nudge__header">
        <div className="nudge__title">
          {getBucketIcon(benefit.classification)} {nudge.title}
        </div>
        <div className="nudge__deadline">{nudge.deadlineText}</div>
      </div>
      <div className="nudge__action-text">{nudge.actionText}</div>
      <button
        className={`nudge__cta nudge__cta--${cssClass}`}
        onClick={() => onResolve(benefit.id)}
        aria-label={`Claim benefit: ${benefit.name}`}
      >
        Claim Benefit
        <ArrowRight size={13} style={{ marginLeft: '4px' }} />
      </button>
    </div>
  );
}
