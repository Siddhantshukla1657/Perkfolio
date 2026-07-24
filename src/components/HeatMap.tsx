import { useState, useCallback, useRef, useEffect } from 'react';
import type { Benefit, PortfolioFilter, TraceChain } from '../types';
import { formatCurrency, sortByUrgency } from '../utils/helpers';
import { BenefitCard } from './BenefitCard';
import { BenefitDetailRow } from './BenefitDetailRow';
import { TraceModal } from './TraceModal';
import { Package, AlertTriangle, ShieldCheck, Activity, Bell } from 'lucide-react';

interface HeatMapProps {
  benefits: Benefit[];
  onResolveNudge: (benefitId: string) => void;
  flashingBenefitId: string | null;
}

export function HeatMap({ benefits, onResolveNudge, flashingBenefitId }: HeatMapProps) {
  const [filter, setFilter] = useState<PortfolioFilter>('all');
  const [selectedBenefitId, setSelectedBenefitId] = useState<string | null>(null);
  const [expandedBenefitId, setExpandedBenefitId] = useState<string | null>(null);
  const [traceChain, setTraceChain] = useState<TraceChain | null>(null);
  const [totalFlash, setTotalFlash] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const prevTotal = useRef(0);

  const sorted = sortByUrgency(benefits);
  const filtered = filter === 'all'
    ? sorted
    : sorted.filter(b => b.classification === filter);

  const totalUnclaimed = benefits.reduce((sum, b) => sum + b.unclaimedValue, 0);
  const activeNudgeCount = benefits.filter(b => b.nudge && b.nudge.status === 'active').length;

  // Flash total when it changes
  useEffect(() => {
    if (prevTotal.current !== 0 && prevTotal.current !== totalUnclaimed) {
      setTotalFlash(true);
      const t = setTimeout(() => setTotalFlash(false), 600);
      return () => clearTimeout(t);
    }
    prevTotal.current = totalUnclaimed;
  }, [totalUnclaimed]);

  const counts = {
    all: benefits.length,
    Unaware: benefits.filter(b => b.classification === 'Unaware').length,
    'Near-miss': benefits.filter(b => b.classification === 'Near-miss').length,
    Mismatched: benefits.filter(b => b.classification === 'Mismatched').length,
  };

  const handleBoxClick = useCallback((id: string) => {
    setSelectedBenefitId(prev => prev === id ? null : id);
    setExpandedBenefitId(prev => prev === id ? null : id);
  }, []);

  const handleOpenTrace = useCallback((benefitId: string) => {
    const benefit = benefits.find(b => b.id === benefitId);
    if (benefit) setTraceChain(benefit.traceChain);
  }, [benefits]);

  // Keyboard navigation on the grid
  const handleGridKeyDown = useCallback((e: React.KeyboardEvent) => {
    const boxes = gridRef.current?.querySelectorAll('[data-benefit-id]');
    if (!boxes || boxes.length === 0) return;

    const currentIndex = filtered.findIndex(b => b.id === selectedBenefitId);
    let nextIndex = currentIndex;

    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        nextIndex = Math.min(currentIndex + 1, filtered.length - 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        nextIndex = Math.max(currentIndex - 1, 0);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedBenefitId) {
          setExpandedBenefitId(prev => prev === selectedBenefitId ? null : selectedBenefitId);
        }
        return;
      default:
        return;
    }

    const nextBenefit = filtered[nextIndex];
    if (nextBenefit) {
      setSelectedBenefitId(nextBenefit.id);
      (boxes[nextIndex] as HTMLElement).focus();
    }
  }, [filtered, selectedBenefitId]);

  // Empty state
  if (benefits.length === 0) {
    return (
      <div className="portfolio__empty" role="status">
        <Package size={48} className="portfolio__empty-icon" />
        <h2 style={{ fontSize: '18px', marginBottom: '8px' }}>No benefit data available</h2>
        <p>This portfolio is empty — no transaction history to analyze yet.</p>
      </div>
    );
  }

  return (
    <div className="portfolio app-container">
      {/* Portfolio Glass Hero Section */}
      <div className="portfolio__hero">
        <div className="hero-glass-card">
          <div className="portfolio__total-label">
            <Activity size={14} style={{ color: 'var(--color-unaware)' }} />
            <span>Total Unclaimed Portfolio Value</span>
          </div>
          <div
            className={`portfolio__total-value ${totalFlash ? 'portfolio__total-value--flash' : ''}`}
            aria-live="polite"
          >
            {formatCurrency(totalUnclaimed)}
          </div>
          <div className="portfolio__subtitle">
            Audited financial entitlement value across {benefits.length} active card perks
          </div>
        </div>

        <div className="hero-glass-card">
          <div className="portfolio__total-label">
            <Bell size={14} style={{ color: 'var(--color-nearmiss)' }} />
            <span>Action Required</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
            {activeNudgeCount} Nudges
          </div>
          <div className="portfolio__subtitle">
            Pending claims eligible for immediate recovery
          </div>
        </div>

        <div className="hero-glass-card">
          <div className="portfolio__total-label">
            <ShieldCheck size={14} style={{ color: 'var(--color-claimed)' }} />
            <span>Audit Coverage</span>
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: 700, color: 'var(--color-claimed)', marginTop: '4px' }}>
            100% Parity
          </div>
          <div className="portfolio__subtitle">
            Deterministic rule-matched source trace chain
          </div>
        </div>
      </div>

      {/* Filter Glass Pill Tabs */}
      <div className="portfolio__filters" role="tablist" aria-label="Filter benefits by classification">
        {(['all', 'Unaware', 'Near-miss', 'Mismatched'] as PortfolioFilter[]).map(f => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            className={`portfolio__filter-btn ${filter === f ? 'portfolio__filter-btn--active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'all' ? 'All Benefits' : f}
            <span className="portfolio__filter-count">{counts[f]}</span>
          </button>
        ))}
      </div>

      {/* Uniform Benefit Glass Card Grid */}
      <div
        className="cards-grid"
        ref={gridRef}
        role="grid"
        aria-label="Benefit portfolio card grid"
        onKeyDown={handleGridKeyDown}
      >
        {filtered.map((benefit) => (
          <BenefitCard
            key={benefit.id}
            benefit={benefit}
            isSelected={selectedBenefitId === benefit.id}
            isFlashing={flashingBenefitId === benefit.id}
            onSelect={() => handleBoxClick(benefit.id)}
            onOpenTrace={handleOpenTrace}
            onResolveNudge={onResolveNudge}
          />
        ))}
      </div>

      {/* Detail Rows (Glass table container) */}
      {filtered.length > 0 && (
        <div className="detail-table-glass" role="table" aria-label="Benefit details">
          {/* Column headers */}
          <div className="detail-row__column-headers" role="row">
            <div className="detail-row__col-label" style={{ textAlign: 'left' }}>Benefit</div>
            <div className="detail-row__col-label">Allocated</div>
            <div className="detail-row__col-label">Used</div>
            <div className="detail-row__col-label">Unclaimed</div>
            <div className="detail-row__col-label">Expiry</div>
            <div className="detail-row__col-label" style={{ width: '80px' }}>Class</div>
            <div className="detail-row__col-label" style={{ width: '32px' }}>Trace</div>
            <div className="detail-row__col-label" style={{ width: '16px' }}></div>
          </div>

          {filtered.map(benefit => (
            <BenefitDetailRow
              key={benefit.id}
              benefit={benefit}
              isExpanded={expandedBenefitId === benefit.id}
              onToggle={() => setExpandedBenefitId(prev => prev === benefit.id ? null : benefit.id)}
              onOpenTrace={handleOpenTrace}
              onResolveNudge={onResolveNudge}
            />
          ))}
        </div>
      )}

      {/* Filtered empty state */}
      {filtered.length === 0 && (
        <div className="portfolio__empty" role="status">
          <AlertTriangle size={32} style={{ color: 'var(--text-tertiary)', marginBottom: '12px' }} />
          <p>No benefits match the "{filter}" filter.</p>
        </div>
      )}

      {/* Trace modal */}
      {traceChain && (
        <TraceModal traceChain={traceChain} onClose={() => setTraceChain(null)} />
      )}
    </div>
  );
}
