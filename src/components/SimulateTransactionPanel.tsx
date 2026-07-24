import type { SyntheticTransaction } from '../types';
import { X, Zap } from 'lucide-react';

interface SimulateTransactionPanelProps {
  scenarios: SyntheticTransaction[];
  onSimulate: (tx: SyntheticTransaction) => void;
  onClose: () => void;
}

export function SimulateTransactionPanel({ scenarios, onSimulate, onClose }: SimulateTransactionPanelProps) {
  const badgeColor = (cls: string) => {
    if (cls === 'Unaware') return 'var(--unaware)';
    if (cls === 'Near-miss') return 'var(--nearmiss)';
    return 'var(--mismatched)';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="simulate-modal" onClick={e => e.stopPropagation()}>
        <div className="simulate-modal__header">
          <div className="simulate-modal__title">
            <Zap size={13} style={{ color: 'var(--accent)' }} />
            Transaction Simulator
          </div>
          <button
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 26, height: 26, borderRadius: 4, border: '1px solid var(--border-faint)',
              background: 'transparent', color: 'var(--text-tertiary)', cursor: 'pointer',
            }}
            onClick={onClose}
          >
            <X size={13} />
          </button>
        </div>

        <div className="simulate-modal__body">
          <p className="simulate-modal__desc">
            Run a synthetic transaction through the classifier engine to preview nudge generation and benefit matching.
          </p>

          {scenarios.map(tx => (
            <div
              key={tx.id}
              className="scenario-card"
              onClick={() => onSimulate(tx)}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && onSimulate(tx)}
            >
              <div className="scenario-card__name">
                <span
                  style={{
                    width: 6, height: 6, borderRadius: 2,
                    background: badgeColor(tx.simulatedClassification),
                    display: 'inline-block', flexShrink: 0,
                  }}
                />
                {tx.simulateScenarioName}
              </div>
              <div className="scenario-card__detail">
                {tx.merchantName} &bull; ${tx.amount.toFixed(2)} &bull; {tx.date}
              </div>
              <div className="scenario-card__detail" style={{ marginTop: 2, color: 'var(--text-faint)' }}>
                Predicts: {tx.simulatedClassification} — {tx.eligibleBenefitName}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
