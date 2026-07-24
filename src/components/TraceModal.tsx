import { useEffect, useRef } from 'react';
import type { TraceChain } from '../types';
import { formatCurrencyFull } from '../utils/helpers';
import { X, FileText } from 'lucide-react';

interface TraceModalProps {
  traceChain: TraceChain;
  onClose: () => void;
}

export function TraceModal({ traceChain, onClose }: TraceModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    // Focus trap
    modalRef.current?.focus();
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Accessible: receipt tape degrades to linear list for screen readers
  return (
    <div className="trace-overlay" role="dialog" aria-modal="true" aria-label={`Trace chain for ${traceChain.benefitName}`}>
      <div className="trace-overlay__backdrop" onClick={onClose} />
      <div
        className="trace-modal"
        ref={modalRef}
        tabIndex={-1}
      >
        {/* Perforated edge top */}
        <div className="trace-modal__perforated-edge" aria-hidden="true" />

        <div className="trace-modal__header">
          <div>
            <div className="trace-modal__title">Trace Chain Receipt</div>
            <div className="trace-modal__subtitle">
              {traceChain.benefitName} · Generated {new Date(traceChain.generatedAt).toLocaleDateString()}
            </div>
          </div>
          <button
            className="trace-modal__close"
            onClick={onClose}
            aria-label="Close trace chain modal"
          >
            <X size={14} />
          </button>
        </div>

        <div className="trace-modal__body" role="list" aria-label="Trace chain steps">
          {/* Total computed loss */}
          <div className="trace-modal__total">
            <div className="trace-modal__total-label">Computed Loss Value</div>
            <div className="trace-modal__total-value">{formatCurrencyFull(traceChain.totalComputedLoss)}</div>
          </div>

          {/* Steps (receipt tape) */}
          {traceChain.steps.map((step, index) => (
            <div
              key={step.id}
              className="trace-step trace-step--animated"
              role="listitem"
              style={{ animationDelay: `${index * 200}ms` }}
            >
              <div className={`trace-step__marker trace-step__marker--${step.type}`} aria-hidden="true" />
              <div className="trace-step__type">
                Step {step.stepNumber} · {step.type}
              </div>
              <div className="trace-step__title">{step.title}</div>
              <div className="trace-step__timestamp">{step.timestamp}</div>
              <div className="trace-step__details">{step.details}</div>

              {step.codeSnippet && (
                <pre className="trace-step__code" aria-label="Rule code">{step.codeSnippet}</pre>
              )}

              {step.rawJson && (
                <pre className="trace-step__code" aria-label="Raw transaction data">{step.rawJson}</pre>
              )}

              {step.clauseRef && (
                <div className="trace-step__clause-ref" aria-label="Source clause reference">
                  <FileText size={13} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
                  {step.clauseRef}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Perforated edge bottom */}
        <div className="trace-modal__perforated-edge trace-modal__perforated-edge--bottom" aria-hidden="true" />
      </div>
    </div>
  );
}
