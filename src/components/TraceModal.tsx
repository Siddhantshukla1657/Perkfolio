import { useEffect, useRef } from 'react';
import type { TraceChain } from '../types';
import { formatCurrencyFull } from '../utils/helpers';
import { X } from 'lucide-react';

interface TraceModalProps {
  traceChain: TraceChain;
  onClose: () => void;
}

const STEP_TYPE_LABEL: Record<string, string> = {
  transaction: 'TX',
  rule: 'RULE',
  clause: 'T&C',
};

export function TraceModal({ traceChain, onClose }: TraceModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === overlayRef.current) onClose();
  };

  const stepDotClass = (type: string) => {
    if (type === 'transaction') return 'trace-step__dot--transaction';
    if (type === 'rule') return 'trace-step__dot--rule';
    return 'trace-step__dot--clause';
  };

  return (
    <div className="modal-overlay" ref={overlayRef} onClick={handleOverlayClick}>
      <div className="trace-modal">
        {/* Header */}
        <div className="trace-modal__header">
          <div>
            <div className="trace-modal__title">Trace Audit</div>
            <div className="trace-modal__subtitle">{traceChain.benefitName} &bull; Generated {new Date(traceChain.generatedAt).toLocaleDateString()}</div>
          </div>
          <button className="trace-modal__close" onClick={onClose}>
            <X size={13} />
          </button>
        </div>

        {/* Body */}
        <div className="trace-modal__body">
          {/* Total computed loss */}
          <div className="trace-total">
            <div className="trace-total__label">Computed Value At Risk</div>
            <div className="trace-total__value">{formatCurrencyFull(traceChain.totalComputedLoss)}</div>
          </div>

          {/* Step chain */}
          {traceChain.steps.map((step, idx) => {
            const isLast = idx === traceChain.steps.length - 1;
            return (
              <div key={step.id} className="trace-step">
                <div className="trace-step__indicator">
                  <div className={`trace-step__dot ${stepDotClass(step.type)}`}>
                    <span style={{ fontSize: 7, fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color: 'inherit', lineHeight: 1 }}>
                      {step.stepNumber}
                    </span>
                  </div>
                  {!isLast && <div className="trace-step__line" />}
                </div>
                <div className="trace-step__body">
                  <div className="trace-step__meta">
                    {STEP_TYPE_LABEL[step.type] ?? step.type} &bull; {step.timestamp}
                  </div>
                  <div className="trace-step__title">{step.title}</div>
                  <div className="trace-step__details">{step.details}</div>
                  {step.codeSnippet && (
                    <pre className="trace-step__code">{step.codeSnippet}</pre>
                  )}
                  {step.rawJson && (
                    <pre className="trace-step__code">{step.rawJson}</pre>
                  )}
                  {step.clauseRef && (
                    <div className="trace-step__clause">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                        <polyline points="14 2 14 8 20 8"/>
                      </svg>
                      {step.clauseRef}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="trace-modal__footer">
          <button className="trace-claim-btn">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Claim Now — {formatCurrencyFull(traceChain.totalComputedLoss)}
          </button>
        </div>
      </div>
    </div>
  );
}
