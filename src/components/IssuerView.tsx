import { useState } from 'react';
import type { IssuerCategorySummary, IssuerCardSummary } from '../types';
import { formatCurrency, formatCurrencyFull } from '../utils/helpers';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface IssuerViewProps {
  categorySummary: IssuerCategorySummary[];
  cardSummary: IssuerCardSummary[];
}

type IssuerFilter = 'all' | 'Mismatched' | 'Unaware' | 'Near-miss';

export function IssuerView({ categorySummary, cardSummary }: IssuerViewProps) {
  const [filter, setFilter] = useState<IssuerFilter>('all');

  const totalMismatched = categorySummary.reduce((s, c) => s + c.mismatchedTotalValue, 0);
  const totalUnaware = categorySummary.reduce((s, c) => s + c.unawareTotalValue, 0);
  const totalNearMiss = categorySummary.reduce((s, c) => s + c.nearMissTotalValue, 0);
  const grandTotal = totalMismatched + totalUnaware + totalNearMiss;
  const totalMembers = categorySummary[0]?.totalMembers ?? 0;

  const maxBarValue = Math.max(...categorySummary.map(c =>
    c.mismatchedCount + c.unawareCount + c.nearMissCount
  ));

  return (
    <div className="page-content">
      {/* KPI Row */}
      <div className="issuer-kpi-row">
        <div className="kpi-card kpi-card--primary">
          <div className="kpi-label">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
            </svg>
            Total Value at Risk
          </div>
          <div className="kpi-value">{formatCurrency(grandTotal)}</div>
          <div className="kpi-sub">
            <TrendingUp size={10} style={{ color: 'var(--success)' }} />
            <span>Across {totalMembers.toLocaleString()} card members</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label" style={{ color: 'var(--mismatched)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Mismatched
          </div>
          <div className="kpi-value kpi-value--mismatched">{formatCurrency(totalMismatched)}</div>
          <div className="kpi-sub" style={{ color: 'var(--mismatched)' }}>
            {((totalMismatched / grandTotal) * 100).toFixed(1)}% of total risk
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label" style={{ color: 'var(--unaware)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            Unaware
          </div>
          <div className="kpi-value kpi-value--unaware">{formatCurrency(totalUnaware)}</div>
          <div className="kpi-sub" style={{ color: 'var(--unaware)' }}>
            {((totalUnaware / grandTotal) * 100).toFixed(1)}% of total risk
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label" style={{ color: 'var(--nearmiss)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            Near-miss
          </div>
          <div className="kpi-value kpi-value--nearmiss">{formatCurrency(totalNearMiss)}</div>
          <div className="kpi-sub" style={{ color: 'var(--nearmiss)' }}>
            {((totalNearMiss / grandTotal) * 100).toFixed(1)}% of total risk
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12 }}>
        {/* Category breakdown chart */}
        <div className="issuer-chart-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div className="issuer-chart-card__title" style={{ marginBottom: 0, flex: 1 }}>
              Category Misclassification Distribution
            </div>
            <div style={{ display: 'flex', gap: 4 }}>
              {(['all', 'Mismatched', 'Unaware', 'Near-miss'] as IssuerFilter[]).map(f => (
                <button
                  key={f}
                  style={{
                    padding: '2px 8px', borderRadius: 3, border: '1px solid',
                    fontSize: 10, cursor: 'pointer', fontWeight: 600,
                    background: filter === f ? 'var(--accent-dim)' : 'transparent',
                    color: filter === f ? 'var(--accent)' : 'var(--text-faint)',
                    borderColor: filter === f ? 'var(--accent-border)' : 'transparent',
                    transition: 'all 120ms',
                  }}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? 'All' : f}
                </button>
              ))}
            </div>
          </div>

          {categorySummary.map(cat => {
            const total = cat.mismatchedCount + cat.unawareCount + cat.nearMissCount;
            const mPct = (cat.mismatchedCount / total) * 100;
            const uPct = (cat.unawareCount / total) * 100;
            const nPct = (cat.nearMissCount / total) * 100;
            const barWidth = (total / maxBarValue) * 100;
            return (
              <div key={cat.category} className="issuer-bar-row">
                <div className="issuer-bar-label" title={cat.category}>{cat.category}</div>
                <div className="issuer-bar-track" style={{ flex: 1 }}>
                  <div style={{ width: `${barWidth}%`, display: 'flex', height: '100%' }}>
                    {(filter === 'all' || filter === 'Mismatched') && (
                      <div
                        className="issuer-bar-seg issuer-bar-seg--mismatched"
                        style={{ width: `${mPct}%` }}
                        title={`Mismatched: ${cat.mismatchedCount.toLocaleString()}`}
                      >
                        {cat.mismatchedCount > 3000 && cat.mismatchedCount.toLocaleString()}
                      </div>
                    )}
                    {(filter === 'all' || filter === 'Unaware') && (
                      <div
                        className="issuer-bar-seg issuer-bar-seg--unaware"
                        style={{ width: `${uPct}%` }}
                        title={`Unaware: ${cat.unawareCount.toLocaleString()}`}
                      >
                        {cat.unawareCount > 3000 && cat.unawareCount.toLocaleString()}
                      </div>
                    )}
                    {(filter === 'all' || filter === 'Near-miss') && (
                      <div
                        className="issuer-bar-seg issuer-bar-seg--nearmiss"
                        style={{ width: `${nPct}%` }}
                        title={`Near-miss: ${cat.nearMissCount.toLocaleString()}`}
                      >
                        {cat.nearMissCount > 3000 && cat.nearMissCount.toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
                <div className="issuer-bar-count">{total.toLocaleString()}</div>
              </div>
            );
          })}

          {/* Legend */}
          <div className="issuer-legend">
            <div className="issuer-legend-item">
              <div className="issuer-legend-dot" style={{ background: 'var(--mismatched)' }} />
              Mismatched
            </div>
            <div className="issuer-legend-item">
              <div className="issuer-legend-dot" style={{ background: 'var(--unaware)' }} />
              Unaware
            </div>
            <div className="issuer-legend-item">
              <div className="issuer-legend-dot" style={{ background: 'var(--nearmiss)' }} />
              Near-miss
            </div>
          </div>
        </div>

        {/* Card Product Summary */}
        <div className="issuer-chart-card">
          <div className="issuer-chart-card__title">Card Product Performance</div>
          {cardSummary.map(card => (
            <div key={card.cardProduct} style={{
              padding: '10px 12px', marginBottom: 8,
              background: 'var(--bg-surface)', border: '1px solid var(--border-faint)',
              borderRadius: 6,
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                {card.cardProduct}
              </div>
              <div style={{ display: 'flex', gap: 20 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 2 }}>
                    Unclaimed Value
                  </div>
                  <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 14, fontWeight: 700, color: 'var(--nearmiss)' }}>
                    {formatCurrency(card.totalUnclaimedValue)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 2 }}>
                    Mismatch Rate
                  </div>
                  <div style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 14, fontWeight: 700, color: card.mismatchRate > 50 ? 'var(--danger)' : 'var(--nearmiss)' }}>
                    {card.mismatchRate}%
                    {card.mismatchRate > 50
                      ? <TrendingUp size={10} style={{ marginLeft: 4, color: 'var(--danger)', display: 'inline' }} />
                      : <TrendingDown size={10} style={{ marginLeft: 4, color: 'var(--success)', display: 'inline' }} />
                    }
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: 2 }}>
                    Top Category
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                    {card.topCategory}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Category Table */}
      <div className="issuer-table-card">
        <div className="issuer-table-card__title">Category Detail — Misclassification Audit</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="issuer-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Members</th>
                <th style={{ color: 'var(--mismatched)' }}>Mismatched</th>
                <th style={{ color: 'var(--unaware)' }}>Unaware</th>
                <th style={{ color: 'var(--nearmiss)' }}>Near-miss</th>
                <th>Total Value at Risk</th>
                <th style={{ minWidth: 280 }}>Primary Mismatch Reason</th>
              </tr>
            </thead>
            <tbody>
              {categorySummary.map(cat => {
                const totalValue = cat.mismatchedTotalValue + cat.unawareTotalValue + cat.nearMissTotalValue;
                return (
                  <tr key={cat.category}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 12 }}>{cat.category}</td>
                    <td style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{cat.totalMembers.toLocaleString()}</td>
                    <td>
                      <span style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--mismatched)', fontWeight: 700 }}>
                        {cat.mismatchedCount.toLocaleString()}
                      </span>
                      <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                        {formatCurrency(cat.mismatchedTotalValue)}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--unaware)', fontWeight: 700 }}>
                        {cat.unawareCount.toLocaleString()}
                      </span>
                      <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                        {formatCurrency(cat.unawareTotalValue)}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--nearmiss)', fontWeight: 700 }}>
                        {cat.nearMissCount.toLocaleString()}
                      </span>
                      <div style={{ fontSize: 10, color: 'var(--text-faint)' }}>
                        {formatCurrency(cat.nearMissTotalValue)}
                      </div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {formatCurrencyFull(totalValue)}
                      </span>
                    </td>
                    <td className="reason-cell">{cat.primaryMismatchReason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
