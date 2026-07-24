import type { Benefit } from '../types';
import { formatCurrency, getClassificationCSSClass } from '../utils/helpers';
import { FileSearch, Clock, Plane, Car, Smartphone, ShoppingBag, Compass, ShieldCheck, ArrowRight } from 'lucide-react';

interface BenefitCardProps {
  benefit: Benefit;
  isSelected: boolean;
  isFlashing: boolean;
  onSelect: () => void;
  onOpenTrace: (id: string) => void;
  onResolveNudge: (id: string) => void;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Travel & Lodging': return <Plane size={13} />;
    case 'Car Rental & Transit': return <Car size={13} />;
    case 'Device & Technology': return <Smartphone size={13} />;
    case 'Retail & Purchase Protection': return <ShoppingBag size={13} />;
    case 'Lifestyle & Memberships': return <Compass size={13} />;
    case 'Protection & Warranty': return <ShieldCheck size={13} />;
    default: return <ShieldCheck size={13} />;
  }
}

export function BenefitCard({
  benefit,
  isSelected,
  isFlashing,
  onSelect,
  onOpenTrace,
  onResolveNudge,
}: BenefitCardProps) {
  const bucketClass = getClassificationCSSClass(benefit.classification);
  const isUrgent = benefit.daysToExpiry <= 14;
  const usedPercentage = Math.min(100, Math.max(0, (benefit.usedValue / benefit.allocatedValue) * 100));

  return (
    <div
      data-benefit-id={benefit.id}
      className={[
        'benefit-card',
        `benefit-card--${bucketClass}`,
        isSelected ? 'benefit-card--selected' : '',
        isFlashing ? 'benefit-card--flash' : '',
      ].filter(Boolean).join(' ')}
      onClick={onSelect}
      tabIndex={0}
      role="gridcell"
      aria-label={`${benefit.name}: ${formatCurrency(benefit.unclaimedValue)} unclaimed, ${benefit.daysToExpiry} days left, classified ${benefit.classification}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      {/* Card Header */}
      <div className="benefit-card__top">
        <div className="benefit-card__category">
          {getCategoryIcon(benefit.category)}
          <span>{benefit.category}</span>
        </div>
        <span className={`classification-tag classification-tag--${bucketClass}`}>
          {benefit.classification}
        </span>
      </div>

      {/* Card Body */}
      <div className="benefit-card__body">
        <h3 className="benefit-card__title">{benefit.name}</h3>

        <div className="benefit-card__value-row">
          <div className="benefit-card__value">{formatCurrency(benefit.unclaimedValue)}</div>
          <div className="benefit-card__value-sub">unclaimed</div>
        </div>

        {/* Mini Usage Progress Bar */}
        <div className="benefit-card__progress-wrap">
          <div className="benefit-card__progress-bar">
            <div
              className="benefit-card__progress-fill"
              style={{ width: `${usedPercentage}%` }}
            />
          </div>
          <div className="benefit-card__progress-labels">
            <span>Used: {formatCurrency(benefit.usedValue)}</span>
            <span>Max: {formatCurrency(benefit.allocatedValue)}</span>
          </div>
        </div>
      </div>

      {/* Card Footer */}
      <div className="benefit-card__footer">
        <div className={`benefit-card__expiry ${isUrgent ? 'benefit-card__expiry--urgent' : ''}`}>
          <Clock size={12} />
          <span>{benefit.daysToExpiry} days left</span>
        </div>

        <div className="benefit-card__actions">
          <button
            className="benefit-card__btn-trace"
            onClick={(e) => {
              e.stopPropagation();
              onOpenTrace(benefit.id);
            }}
            title="View Trace Chain"
            aria-label={`View trace chain for ${benefit.name}`}
          >
            <FileSearch size={13} />
            <span>Trace</span>
          </button>

          {benefit.nudge && benefit.nudge.status === 'active' && (
            <button
              className="benefit-card__btn-claim"
              onClick={(e) => {
                e.stopPropagation();
                onResolveNudge(benefit.id);
              }}
              aria-label={`Claim ${benefit.name}`}
            >
              <span>Claim</span>
              <ArrowRight size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
