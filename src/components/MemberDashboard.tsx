import { useState, useCallback } from 'react';
import type { Benefit, PortfolioFilter, TraceChain, BenefitCategory } from '../types';
import { formatCurrency, formatCurrencyFull, getClassificationCSSClass, sortByUrgency } from '../utils/helpers';
import { TraceModal } from './TraceModal';
import {
  TrendingUp, TrendingDown, AlertCircle, ChevronRight,
  LayoutGrid, List, FileSearch, Clock, Plane, Car,
  Smartphone, ShoppingBag, Compass, ShieldCheck, ArrowRight,
  Activity, Zap
} from 'lucide-react';

interface MemberDashboardProps {
  benefits: Benefit[];
  onResolveNudge: (benefitId: string, resolutionMessage: string) => void;
}

type CategoryGroup = {
  name: BenefitCategory;
  label: string;
  iconType: 'travel' | 'protection' | 'credits' | 'device' | 'lifestyle' | 'retail';
  total: number;
  unclaimed: number;
  count: number;
};

function getBenefitIconType(category: BenefitCategory): CategoryGroup['iconType'] {
  if (category.includes('Travel')) return 'travel';
  if (category.includes('Car')) return 'travel';
  if (category.includes('Protection') || category.includes('Warranty')) return 'protection';
  if (category.includes('Device')) return 'device';
  if (category.includes('Lifestyle')) return 'lifestyle';
  if (category.includes('Retail')) return 'retail';
  return 'credits';
}

function getCategoryIcon(category: string, size = 13) {
  switch (category) {
    case 'Travel & Lodging': return <Plane size={size} />;
    case 'Car Rental & Transit': return <Car size={size} />;
    case 'Device & Technology': return <Smartphone size={size} />;
    case 'Retail & Purchase Protection': return <ShoppingBag size={size} />;
    case 'Lifestyle & Memberships': return <Compass size={size} />;
    case 'Protection & Warranty': return <ShieldCheck size={size} />;
    default: return <ShieldCheck size={size} />;
  }
}

function CategoryIcon({ type, size = 16 }: { type: CategoryGroup['iconType']; size?: number }) {
  const cls = `cat-icon cat-icon--${type}`;
  const s = size;
  if (type === 'travel') return (
    <div className={cls}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
      </svg>
    </div>
  );
  if (type === 'protection') return (
    <div className={cls}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      </svg>
    </div>
  );
  if (type === 'device') return (
    <div className={cls}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>
        <line x1="12" y1="18" x2="12" y2="18"/>
      </svg>
    </div>
  );
  if (type === 'lifestyle') return (
    <div className={cls}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    </div>
  );
  if (type === 'retail') return (
    <div className={cls}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
      </svg>
    </div>
  );
  return (
    <div className={cls}>
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
      </svg>
    </div>
  );
}

const FILTER_LABELS: Record<PortfolioFilter, string> = {
  all: 'All',
  Unaware: 'Unaware',
  'Near-miss': 'Near-miss',
  Mismatched: 'Mismatched',
};

const FILTERS: PortfolioFilter[] = ['all', 'Unaware', 'Near-miss', 'Mismatched'];

// ── Heatmap View Component ──────────────────────────────────────────────
const URGENCY_BUCKETS = [
  { label: 'Critical',  sublabel: '< 14 days',  min: 0,   max: 14  },
  { label: 'High',      sublabel: '14–30 days',  min: 14,  max: 30  },
  { label: 'Medium',    sublabel: '30–60 days',  min: 30,  max: 60  },
  { label: 'Low',       sublabel: '60+ days',    min: 60,  max: 9999 },
];

const CLS_SOLID: Record<string, string> = {
  'Unaware':    '59,130,246',
  'Near-miss':  '251,146,60',
  'Mismatched': '251,191,36',
};

function BenefitHeatmapView({
  benefits,
  onOpenTrace,
}: {
  benefits: Benefit[];
  onOpenTrace: (id: string) => void;
}) {
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);

  // All unique categories in display order
  const categories = Array.from(new Set(benefits.map(b => b.category)));

  // For each cell (category × bucket), collect benefits
  function getCellBenefits(cat: string, bucket: typeof URGENCY_BUCKETS[0]) {
    return benefits.filter(b =>
      b.category === cat &&
      b.daysToExpiry >= bucket.min &&
      b.daysToExpiry < bucket.max
    );
  }

  // Max unclaimed in any single cell — used for intensity
  const cellMaxVal = Math.max(
    ...categories.flatMap(cat =>
      URGENCY_BUCKETS.map(bkt => getCellBenefits(cat, bkt).reduce((s, b) => s + b.unclaimedValue, 0))
    ),
    1
  );

  // Per-row totals for the right-side summary
  const totalUnclaimed = benefits.reduce((s, b) => s + b.unclaimedValue, 0);
  const urgentCount    = benefits.filter(b => b.daysToExpiry <= 14).length;

  const byClass: Record<string, number> = {};
  for (const b of benefits) byClass[b.classification] = (byClass[b.classification] ?? 0) + 1;

  return (
    <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Top legend bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, color: 'var(--text-faint)' }}>
          <Activity size={13} style={{ color: 'var(--accent)' }} />
          Risk Heatmap — rows: category &nbsp;|&nbsp; columns: urgency &nbsp;|&nbsp; intensity: unclaimed value
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          {urgentCount > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--nearmiss)', fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700 }}>
              <Zap size={11} /> {urgentCount} expiring &lt;14d
            </span>
          )}
          {['Unaware','Near-miss','Mismatched'].map(cls => (
            <span key={cls} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontFamily: 'IBM Plex Mono, monospace', color: `rgba(${CLS_SOLID[cls]},0.9)` }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, background: `rgba(${CLS_SOLID[cls]},0.6)`, display: 'inline-block', border: `1px solid rgba(${CLS_SOLID[cls]},0.9)` }} />
              {cls} ({byClass[cls] ?? 0})
            </span>
          ))}
        </div>
      </div>

      {/* Matrix */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 3 }}>
          {/* Column headers */}
          <thead>
            <tr>
              <th style={{
                width: 160, textAlign: 'left', padding: '6px 10px',
                fontFamily: 'IBM Plex Mono, monospace', fontSize: 11,
                fontWeight: 700, color: 'var(--text-faint)',
                textTransform: 'uppercase', letterSpacing: '0.6px',
              }}>Category</th>
              {URGENCY_BUCKETS.map(bkt => (
                <th key={bkt.label} style={{
                  padding: '6px 8px', textAlign: 'center',
                  fontFamily: 'IBM Plex Mono, monospace',
                  fontSize: 11, fontWeight: 700,
                  color: bkt.label === 'Critical' ? 'var(--nearmiss)' : 'var(--text-faint)',
                  textTransform: 'uppercase', letterSpacing: '0.6px',
                }}>
                  {bkt.label}
                  <div style={{ fontWeight: 400, fontSize: 10, color: 'var(--text-faint)', textTransform: 'none' }}>{bkt.sublabel}</div>
                </th>
              ))}
              <th style={{
                width: 90, textAlign: 'right', padding: '6px 8px',
                fontFamily: 'IBM Plex Mono, monospace', fontSize: 11,
                fontWeight: 700, color: 'var(--text-faint)',
                textTransform: 'uppercase', letterSpacing: '0.6px',
              }}>Row Total</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(cat => {
              const rowBenefits = benefits.filter(b => b.category === cat);
              const rowTotal = rowBenefits.reduce((s, b) => s + b.unclaimedValue, 0);

              return (
                <tr key={cat}>
                  {/* Row label */}
                  <td style={{
                    padding: '8px 10px', verticalAlign: 'middle',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-faint)',
                    borderRadius: 4,
                    fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)',
                    whiteSpace: 'nowrap',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      {getCategoryIcon(cat, 13)}
                      <span style={{ fontSize: 12 }}>{cat.replace(' & ', '\n& ')}</span>
                    </div>
                  </td>

                  {/* Cells */}
                  {URGENCY_BUCKETS.map(bkt => {
                    const cellBenefits = getCellBenefits(cat, bkt);
                    const cellVal = cellBenefits.reduce((s, b) => s + b.unclaimedValue, 0);
                    const intensity = cellVal / cellMaxVal; // 0..1

                    // Determine dominant classification
                    const clsCounts: Record<string,number> = {};
                    for (const b of cellBenefits) clsCounts[b.classification] = (clsCounts[b.classification] ?? 0) + 1;
                    const domCls = Object.entries(clsCounts).sort((a,b) => b[1]-a[1])[0]?.[0] ?? 'Unaware';
                    const rgb = CLS_SOLID[domCls] ?? CLS_SOLID['Unaware'];

                    const cellKey = `${cat}-${bkt.label}`;
                    const isHovered = hoveredCell === cellKey;
                    const isEmpty = cellBenefits.length === 0;

                    return (
                      <td
                        key={bkt.label}
                        onClick={() => cellBenefits.forEach(b => onOpenTrace(b.id))}
                        onMouseEnter={() => setHoveredCell(isEmpty ? null : cellKey)}
                        onMouseLeave={() => setHoveredCell(null)}
                        title={isEmpty ? undefined : `${cat} / ${bkt.label}: ${cellBenefits.length} benefits, ${formatCurrency(cellVal)} unclaimed`}
                        style={{
                          padding: '10px 8px',
                          verticalAlign: 'middle',
                          textAlign: 'center',
                          borderRadius: 4,
                          cursor: isEmpty ? 'default' : 'pointer',
                          transition: 'all 120ms ease',
                          position: 'relative',
                          minWidth: 90,
                          // Intensity-driven background
                          background: isEmpty
                            ? 'var(--bg-elevated)'
                            : `rgba(${rgb},${0.07 + intensity * 0.55})`,
                          border: isEmpty
                            ? '1px solid var(--border-faint)'
                            : isHovered
                              ? `2px solid rgba(${rgb},0.9)`
                              : `1px solid rgba(${rgb},${0.2 + intensity * 0.5})`,
                          boxShadow: (!isEmpty && intensity > 0.5)
                            ? `inset 0 0 ${Math.round(intensity * 20)}px rgba(${rgb},${intensity * 0.2})`
                            : 'none',
                          transform: isHovered ? 'scale(1.03)' : 'scale(1)',
                        }}
                      >
                        {isEmpty ? (
                          <span style={{ fontSize: 11, color: 'var(--text-faint)', fontFamily: 'IBM Plex Mono, monospace' }}>—</span>
                        ) : (
                          <>
                            <div style={{
                              fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700,
                              fontSize: intensity > 0.5 ? 15 : 13,
                              color: `rgba(${rgb},${0.7 + intensity * 0.3})`,
                              lineHeight: 1.1,
                            }}>{formatCurrency(cellVal)}</div>
                            <div style={{
                              fontFamily: 'IBM Plex Mono, monospace', fontSize: 11,
                              color: `rgba(${rgb},0.6)`, marginTop: 3,
                            }}>{cellBenefits.length} benefit{cellBenefits.length !== 1 ? 's' : ''}</div>
                            {/* Intensity bar at bottom of cell */}
                            <div style={{
                              position: 'absolute', bottom: 0, left: 0,
                              width: `${Math.round(intensity * 100)}%`,
                              height: 3,
                              background: `rgba(${rgb},${0.5 + intensity * 0.4})`,
                              borderRadius: '0 0 0 4px',
                              transition: 'width 0.4s ease',
                            }} />
                          </>
                        )}
                      </td>
                    );
                  })}

                  {/* Row total */}
                  <td style={{
                    padding: '8px 10px', textAlign: 'right',
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-faint)',
                    borderRadius: 4,
                    fontFamily: 'IBM Plex Mono, monospace',
                    fontSize: 13, fontWeight: 700,
                    color: rowTotal > 0 ? 'var(--nearmiss)' : 'var(--text-faint)',
                  }}>
                    {rowTotal > 0 ? formatCurrency(rowTotal) : '—'}
                  </td>
                </tr>
              );
            })}

            {/* Column totals row */}
            <tr>
              <td style={{
                padding: '8px 10px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-faint)',
                borderRadius: 4,
                fontFamily: 'IBM Plex Mono, monospace', fontSize: 11,
                fontWeight: 700, color: 'var(--text-faint)',
                textTransform: 'uppercase',
              }}>Column Total</td>
              {URGENCY_BUCKETS.map(bkt => {
                const colBenefits = benefits.filter(b => b.daysToExpiry >= bkt.min && b.daysToExpiry < bkt.max);
                const colTotal = colBenefits.reduce((s, b) => s + b.unclaimedValue, 0);
                return (
                  <td key={bkt.label} style={{
                    padding: '8px 8px', textAlign: 'center',
                    background: bkt.label === 'Critical' ? 'rgba(251,146,60,0.07)' : 'var(--bg-surface)',
                    border: bkt.label === 'Critical' ? '1px solid rgba(251,146,60,0.25)' : '1px solid var(--border-faint)',
                    borderRadius: 4,
                    fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, fontWeight: 700,
                    color: bkt.label === 'Critical' ? 'var(--nearmiss)' : colTotal > 0 ? 'var(--text-primary)' : 'var(--text-faint)',
                  }}>
                    {colTotal > 0 ? formatCurrency(colTotal) : '—'}
                    {colBenefits.length > 0 && (
                      <div style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-faint)', marginTop: 2 }}>
                        {colBenefits.length} benefits
                      </div>
                    )}
                  </td>
                );
              })}
              <td style={{
                padding: '8px 10px', textAlign: 'right',
                background: 'rgba(251,146,60,0.06)',
                border: '1px solid rgba(251,146,60,0.2)',
                borderRadius: 4,
                fontFamily: 'IBM Plex Mono, monospace', fontSize: 14, fontWeight: 700,
                color: 'var(--nearmiss)',
              }}>{formatCurrency(totalUnclaimed)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Color scale legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 4 }}>
        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--text-faint)' }}>Low risk</span>
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: 'linear-gradient(to right, var(--bg-elevated), rgba(251,146,60,0.7))' }} />
        <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--nearmiss)', fontWeight: 600 }}>High risk</span>
      </div>
    </div>
  );
}


// ── Benefit Card Component ──────────────────────────────────────────────
function BenefitCardGrid({
  benefit,
  onOpenTrace,
  onResolveNudge,
  isResolved,
}: {
  benefit: Benefit;
  onOpenTrace: (id: string) => void;
  onResolveNudge: (b: Benefit) => void;
  isResolved: boolean;
}) {
  const bucketClass = getClassificationCSSClass(benefit.classification);
  const badgeClass = bucketClass === 'near-miss' ? 'nearmiss' : bucketClass;
  const isUrgent = benefit.daysToExpiry <= 14;
  const usedPct = Math.min(100, benefit.allocatedValue > 0 ? (benefit.usedValue / benefit.allocatedValue) * 100 : 0);

  return (
    <div className={`benefit-card benefit-card--${bucketClass}`}>
      {/* Top row: category + classification tag */}
      <div className="benefit-card__top">
        <div className="benefit-card__category">
          {getCategoryIcon(benefit.category, 12)}
          <span>{benefit.category.toUpperCase()}</span>
        </div>
        <span className={`classification-tag classification-tag--${badgeClass}`}>
          {benefit.classification.toUpperCase()}
        </span>
      </div>

      {/* Title */}
      <div className="benefit-card__body">
        <h3 className="benefit-card__title">{benefit.name}</h3>

        {/* Big value */}
        <div className="benefit-card__value-row">
          <div className="benefit-card__value">{formatCurrency(benefit.unclaimedValue)}</div>
          <div className="benefit-card__value-sub">UNCLAIMED</div>
        </div>

        {/* Progress bar */}
        <div className="benefit-card__progress-wrap">
          <div className="benefit-card__progress-bar">
            <div className="benefit-card__progress-fill" style={{ width: `${usedPct}%` }} />
          </div>
          <div className="benefit-card__progress-labels">
            <span>Used: {formatCurrency(benefit.usedValue)}</span>
            <span>Max: {formatCurrencyFull(benefit.allocatedValue)}</span>
          </div>
        </div>
      </div>

      {/* Footer: expiry + actions */}
      <div className="benefit-card__footer">
        <div className={`benefit-card__expiry ${isUrgent ? 'benefit-card__expiry--urgent' : ''}`}>
          <Clock size={12} />
          <span>{benefit.daysToExpiry} days left</span>
        </div>

        <div className="benefit-card__actions">
          <button
            className="benefit-card__btn-trace"
            onClick={(e) => { e.stopPropagation(); onOpenTrace(benefit.id); }}
            title="View Trace Chain"
          >
            <FileSearch size={13} />
            <span>Trace</span>
          </button>

          {benefit.unclaimedValue > 0 && !isResolved && benefit.nudge && benefit.nudge.status === 'active' && (
            <button
              className="benefit-card__btn-claim"
              onClick={(e) => { e.stopPropagation(); onResolveNudge(benefit); }}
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

export function MemberDashboard({ benefits, onResolveNudge }: MemberDashboardProps) {
  const [filter, setFilter] = useState<PortfolioFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [traceChain, setTraceChain] = useState<TraceChain | null>(null);
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(new Set());
  const [viewLayout, setViewLayout] = useState<'grid' | 'table' | 'heatmap'>('grid');

  const totalUnclaimed = benefits.reduce((s, b) => s + b.unclaimedValue, 0);
  const totalAllocated = benefits.reduce((s, b) => s + b.allocatedValue, 0);
  const totalUsed = benefits.reduce((s, b) => s + b.usedValue, 0);
  const pendingCount = benefits.filter(b => b.unclaimedValue > 0).length;

  // Category summaries
  const catMap = new Map<BenefitCategory, CategoryGroup>();
  for (const b of benefits) {
    const existing = catMap.get(b.category);
    if (existing) {
      existing.total += b.allocatedValue;
      existing.unclaimed += b.unclaimedValue;
      existing.count++;
    } else {
      catMap.set(b.category, {
        name: b.category,
        label: b.category.replace(' & ', ' & '),
        iconType: getBenefitIconType(b.category),
        total: b.allocatedValue,
        unclaimed: b.unclaimedValue,
        count: 1,
      });
    }
  }
  const categories = Array.from(catMap.values()).slice(0, 6);

  const filtered = sortByUrgency(
    filter === 'all' ? benefits : benefits.filter(b => b.classification === filter)
  );

  const handleRowClick = useCallback((id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  }, []);

  const handleResolve = useCallback((benefit: Benefit) => {
    setResolvedIds(prev => new Set([...prev, benefit.id]));
    onResolveNudge(benefit.id, `Claimed via dashboard — ${new Date().toLocaleDateString()}`);
  }, [onResolveNudge]);

  const getFilterCount = (f: PortfolioFilter) =>
    f === 'all' ? benefits.length : benefits.filter(b => b.classification === f).length;

  return (
    <div className="page-content">
      {/* KPI Row */}
      <div className="kpi-row">
        <div className="kpi-card kpi-card--primary">
          <div className="kpi-label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
            Total Portfolio Value
          </div>
          <div className="kpi-value">{formatCurrencyFull(totalAllocated)}</div>
          <div className="kpi-sub">
            <span className="kpi-trend kpi-trend--up">
              <TrendingUp size={10} />
              +{((totalUsed / totalAllocated) * 100).toFixed(1)}% utilized
            </span>
            <span style={{ color: 'var(--text-faint)' }}>&nbsp;&bull;&nbsp;</span>
            <span>{formatCurrency(totalUsed)} claimed this period</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label"><AlertCircle size={12} />Unclaimed</div>
          <div className="kpi-value kpi-value--nearmiss">{formatCurrencyFull(totalUnclaimed)}</div>
          <div className="kpi-sub" style={{ color: 'var(--nearmiss)' }}>{pendingCount} benefits pending action</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            Pending Actions
          </div>
          <div className="kpi-value kpi-value--unaware">{pendingCount}</div>
          <div className="kpi-sub">Benefits require attention</div>
        </div>

        <div className="kpi-card kpi-card--accent">
          <div className="kpi-label" style={{ color: 'var(--accent)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            Portfolio Health
          </div>
          <div className="kpi-value kpi-value--accent">
            {totalAllocated > 0 ? (((totalAllocated - totalUnclaimed) / totalAllocated) * 100).toFixed(0) : 0}%
          </div>
          <div className="kpi-sub" style={{ color: 'var(--accent)' }}>
            {totalUnclaimed > 0 ? 'Needs attention' : 'Optimal'}
          </div>
        </div>
      </div>

      {/* Category Strip */}
      <div className="category-strip">
        {categories.map(cat => (
          <div key={cat.name} className="cat-card" onClick={() => setFilter(
            filter === 'all' ? 'Unaware' : 'all'
          )}>
            <CategoryIcon type={cat.iconType} size={16} />
            <div className="cat-info">
              <div className="cat-name">{cat.label}</div>
              <div className="cat-value">{formatCurrency(cat.unclaimed)}</div>
              <div className="cat-sub">{cat.count} benefits · {formatCurrency(cat.total)} allocated</div>
            </div>
            <ChevronRight size={12} className="cat-arrow" />
          </div>
        ))}
      </div>

      {/* Benefits Panel */}
      <div className="table-panel">
        <div className="table-toolbar">
          <span className="table-toolbar__title">Benefit Portfolio</span>
          <div className="table-filter-tabs">
            {FILTERS.map(f => (
              <button
                key={f}
                className={`table-filter-tab ${filter === f ? 'table-filter-tab--active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {FILTER_LABELS[f]}
                <span className="table-filter-count">({getFilterCount(f)})</span>
              </button>
            ))}
          </div>
          <div className="table-toolbar__spacer" />
          <div className="table-toolbar__actions">
            {/* View toggle */}
            <button
              className={`icon-btn ${viewLayout === 'grid' ? 'icon-btn--active' : ''}`}
              title="Card grid"
              onClick={() => setViewLayout('grid')}
            >
              <LayoutGrid size={13} />
            </button>
            <button
              className={`icon-btn ${viewLayout === 'table' ? 'icon-btn--active' : ''}`}
              title="Table view"
              onClick={() => setViewLayout('table')}
            >
              <List size={13} />
            </button>
            <button
              className={`icon-btn ${viewLayout === 'heatmap' ? 'icon-btn--active' : ''}`}
              title="Heatmap view"
              onClick={() => setViewLayout('heatmap')}
            >
              <Activity size={13} />
            </button>
            <button className="icon-btn" title="Sort by urgency">
              <TrendingDown size={13} />
            </button>
          </div>
        </div>

        {/* ── CARD GRID VIEW ── */}
        {viewLayout === 'grid' && (
          <div className="benefits-card-grid">
            {filtered.map(benefit => (
              <BenefitCardGrid
                key={benefit.id}
                benefit={benefit}
                isResolved={resolvedIds.has(benefit.id)}
                onOpenTrace={(id) => setTraceChain(benefits.find(b => b.id === id)?.traceChain ?? null)}
                onResolveNudge={handleResolve}
              />
            ))}
          </div>
        )}

        {/* ── TABLE VIEW ── */}
        {viewLayout === 'table' && (
          <div style={{ overflowX: 'auto', overflowY: 'auto', maxHeight: 'calc(100vh - 420px)' }}>
            <table className="benefits-table">
              <thead>
                <tr>
                  <th style={{ width: 220 }}>Benefit</th>
                  <th>Card Product</th>
                  <th>Allocated</th>
                  <th>Used</th>
                  <th>Unclaimed</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(benefit => {
                  const isExpanded = expandedId === benefit.id;
                  const isResolved = resolvedIds.has(benefit.id);
                  const clsKey = getClassificationCSSClass(benefit.classification);
                  const badgeClass = clsKey === 'near-miss' ? 'nearmiss' : clsKey;
                  const isUrgent = benefit.daysToExpiry <= 14;
                  const iconType = getBenefitIconType(benefit.category);

                  return (
                    <>
                      <tr
                        key={benefit.id}
                        onClick={() => handleRowClick(benefit.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <td>
                          <div className="td-benefit-name">
                            <div className={`td-benefit-icon cat-icon cat-icon--${iconType}`} style={{ width: 24, height: 24 }}>
                              {getCategoryIcon(benefit.category, 12)}
                            </div>
                            <div>
                              <div className="td-name-text">{benefit.name}</div>
                              <div className="td-category">{benefit.category}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: 12, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {benefit.cardProduct}
                        </td>
                        <td className="td-mono">{formatCurrencyFull(benefit.allocatedValue)}</td>
                        <td className="td-mono" style={{ color: benefit.usedValue > 0 ? 'var(--success)' : 'var(--text-faint)' }}>
                          {formatCurrencyFull(benefit.usedValue)}
                        </td>
                        <td className="td-unclaimed">
                          {benefit.unclaimedValue > 0 ? formatCurrencyFull(benefit.unclaimedValue) : (
                            <span style={{ color: 'var(--success)', fontSize: 12 }}>Fully Claimed</span>
                          )}
                        </td>
                        <td className={isUrgent ? 'td-expiry-urgent td-mono' : 'td-mono'}>
                          {benefit.daysToExpiry}d
                          <div style={{ fontSize: 11, color: 'var(--text-faint)', fontFamily: 'inherit' }}>
                            {benefit.expiryDate}
                          </div>
                        </td>
                        <td>
                          <span className={`badge badge--${badgeClass}`}>{benefit.classification}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'flex-end' }}>
                            <button
                              className="btn-trace"
                              title="View trace audit"
                              onClick={e => { e.stopPropagation(); setTraceChain(benefit.traceChain); }}
                            >
                              <FileSearch size={13} />
                            </button>
                            {benefit.unclaimedValue > 0 && !isResolved && (
                              <button
                                className="btn-claim"
                                onClick={e => { e.stopPropagation(); handleResolve(benefit); }}
                              >
                                Claim
                              </button>
                            )}
                            <div style={{ color: 'var(--text-faint)', flexShrink: 0 }}>
                              {isExpanded ? <TrendingDown size={13} /> : <ChevronRight size={13} />}
                            </div>
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr key={`${benefit.id}-expanded`} className="expanded-row">
                          <td colSpan={8}>
                            <div className="expanded-content">
                              {benefit.nudge && !isResolved && (
                                <div className={`nudge-inline nudge-inline--${badgeClass === 'nearmiss' ? 'nearmiss' : 'unaware'}`}>
                                  <div className="nudge-inline__title">
                                    <AlertCircle size={12} />
                                    {benefit.nudge.title}
                                  </div>
                                  <div className="nudge-inline__action">{benefit.nudge.actionText}</div>
                                  <div className="nudge-inline__deadline">{benefit.nudge.deadlineText}</div>
                                  <button
                                    className={`nudge-inline__cta nudge-inline__cta--${badgeClass === 'nearmiss' ? 'nearmiss' : 'unaware'}`}
                                    onClick={() => handleResolve(benefit)}
                                  >
                                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                      <polyline points="20 6 9 17 4 12"/>
                                    </svg>
                                    Claim Now
                                  </button>
                                </div>
                              )}
                              {isResolved && (
                                <div className="nudge-inline nudge-inline--resolved">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5">
                                    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                                    <polyline points="22 4 12 14.01 9 11.01"/>
                                  </svg>
                                  <span className="nudge-inline__resolved-text">Marked as claimed — recorded {new Date().toLocaleDateString()}</span>
                                </div>
                              )}
                              <div className="rule-inline">
                                <div className="rule-inline__label">Rule Fired</div>
                                <div className="rule-inline__text">{benefit.ruleFired}</div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ── HEATMAP VIEW ── */}
        {viewLayout === 'heatmap' && (
          <BenefitHeatmapView
            benefits={filtered}
            onOpenTrace={(id) => setTraceChain(benefits.find(b => b.id === id)?.traceChain ?? null)}
          />
        )}

        {/* Table footer */}
        <div style={{
          display: 'flex', alignItems: 'center',
          padding: '10px 16px',
          borderTop: '1px solid var(--border-faint)',
          gap: 20, fontSize: 12, color: 'var(--text-faint)',
          fontFamily: 'IBM Plex Mono, monospace',
        }}>
          <span>{filtered.length} benefits shown</span>
          <span style={{ marginLeft: 'auto' }}>
            Total unclaimed: <span style={{ color: 'var(--nearmiss)', fontWeight: 700 }}>{formatCurrencyFull(totalUnclaimed)}</span>
          </span>
          <button
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '5px 14px', borderRadius: 4,
              border: '1px solid var(--accent-border)',
              background: 'var(--accent)',
              color: '#06090e', fontSize: 11, fontWeight: 700,
              fontFamily: 'IBM Plex Mono, monospace', cursor: 'pointer',
              textTransform: 'uppercase', letterSpacing: '0.5px',
            }}
            onClick={() => {
              const active = filtered.filter(b => b.unclaimedValue > 0 && !resolvedIds.has(b.id));
              active.forEach(b => handleResolve(b));
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Claim All
          </button>
        </div>
      </div>

      {/* Trace Modal */}
      {traceChain && (
        <TraceModal
          traceChain={traceChain}
          onClose={() => setTraceChain(null)}
        />
      )}
    </div>
  );
}
