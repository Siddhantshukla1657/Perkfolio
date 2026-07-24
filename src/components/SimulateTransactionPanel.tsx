import type { SyntheticTransaction } from '../types';
import { X, Zap, ArrowRight, Plane, Car, Smartphone } from 'lucide-react';

interface SimulateTransactionPanelProps {
  scenarios: SyntheticTransaction[];
  onSimulate: (tx: SyntheticTransaction) => void;
  onClose: () => void;
}

function getScenarioIcon(index: number) {
  switch (index) {
    case 0: return <Plane size={15} className="scenario-icon" style={{ color: 'var(--color-unaware)' }} />;
    case 1: return <Car size={15} className="scenario-icon" style={{ color: 'var(--color-nearmiss)' }} />;
    case 2: return <Smartphone size={15} className="scenario-icon" style={{ color: 'var(--color-nearmiss)' }} />;
    default: return <Zap size={15} className="scenario-icon" style={{ color: 'var(--color-unaware)' }} />;
  }
}

export function SimulateTransactionPanel({ scenarios, onSimulate, onClose }: SimulateTransactionPanelProps) {
  return (
    <div className="simulate-overlay" role="dialog" aria-modal="true" aria-label="Simulate a live transaction">
      <div className="simulate-overlay__backdrop" onClick={onClose} />
      <div className="simulate-panel">
        <div className="simulate-panel__header">
          <div className="simulate-panel__title">
            <Zap size={15} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px', color: 'var(--color-unaware)' }} />
            Simulate Live Transaction
          </div>
          <button
            className="trace-modal__close"
            onClick={onClose}
            aria-label="Close simulation panel"
          >
            <X size={14} />
          </button>
        </div>

        <div className="simulate-panel__body">
          <p className="simulate-panel__instructions">
            Select a pre-authored transaction scenario. The classifier mirror will run locally —
            no network call. The heat map will update with a highlight flash, and a nudge will
            generate if the classification is Unaware or Near-miss.
          </p>

          {scenarios.map((tx, idx) => (
            <div
              key={tx.id}
              className="simulate-panel__scenario"
              onClick={() => {
                onSimulate(tx);
                onClose();
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  onSimulate(tx);
                  onClose();
                }
              }}
              aria-label={`Simulate: ${tx.simulateScenarioName}`}
            >
              <div className="simulate-panel__scenario-name">
                {getScenarioIcon(idx)}
                <span>{tx.simulateScenarioName}</span>
              </div>
              <div className="simulate-panel__scenario-detail">
                {tx.merchantName} · ${tx.amount.toFixed(2)} · {tx.paymentChannel}
              </div>
              <div className="simulate-panel__scenario-detail" style={{ marginTop: '4px', color: 'var(--text-tertiary)' }}>
                Expected: {tx.simulatedClassification}
                <ArrowRight size={12} style={{ display: 'inline', margin: '0 4px', verticalAlign: '-1px' }} />
                {tx.eligibleBenefitName}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
