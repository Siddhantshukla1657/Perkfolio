import { useState } from 'react';
import type { IssuerCategorySummary, IssuerCardSummary } from '../types';
import { formatCurrency } from '../utils/helpers';

interface IssuerViewProps {
  categorySummary: IssuerCategorySummary[];
  cardSummary: IssuerCardSummary[];
}

export function IssuerView({ categorySummary, cardSummary }: IssuerViewProps) {
  const [selectedCard, setSelectedCard] = useState<string>('all');

  const filteredCategories = selectedCard === 'all'
    ? categorySummary
    : categorySummary; // In Phase 1, mock data is the same regardless of filter — the filter is a UI demo

  const totalMismatchedValue = categorySummary.reduce((s, c) => s + c.mismatchedTotalValue, 0);
  const totalUnawareValue = categorySummary.reduce((s, c) => s + c.unawareTotalValue, 0);
  const totalNearMissValue = categorySummary.reduce((s, c) => s + c.nearMissTotalValue, 0);

  return (
    <div className="issuer__content">
      {/* Header */}
      <div className="issuer__header">
        <h1 className="issuer__title">Benefit Mismatch Analytics</h1>
        <p className="issuer__subtitle">
          Aggregate classification breakdown across {categorySummary[0]?.totalMembers?.toLocaleString() ?? '—'} card members · Static Phase 1 demo data
        </p>
      </div>

      {/* Card product summary cards */}
      <div className="issuer__cards-grid">
        {cardSummary.map(card => (
          <div key={card.cardProduct} className="issuer__card">
            <div className="issuer__card-product">{card.cardProduct}</div>
            <div className="issuer__card-value">{formatCurrency(card.totalUnclaimedValue)}</div>
            <div className="issuer__card-label">Total unclaimed value</div>
            <div className="issuer__card-mismatch">
              <span className="issuer__card-mismatch-value">{card.mismatchRate}%</span>
              <span className="issuer__card-mismatch-label">mismatch rate · Top: {card.topCategory}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="issuer__filters">
        <span className="issuer__filter-label">Card Product:</span>
        <select
          className="issuer__filter-select"
          value={selectedCard}
          onChange={(e) => setSelectedCard(e.target.value)}
          aria-label="Filter by card product"
        >
          <option value="all">All Card Products</option>
          {cardSummary.map(c => (
            <option key={c.cardProduct} value={c.cardProduct}>{c.cardProduct}</option>
          ))}
        </select>
      </div>

      {/* Bar chart */}
      <div className="issuer__chart-container">
        <h2 className="issuer__chart-title">Classification Distribution by Benefit Category</h2>

        {filteredCategories.map(cat => {
          const total = cat.mismatchedCount + cat.unawareCount + cat.nearMissCount;
          const mPct = total > 0 ? (cat.mismatchedCount / total) * 100 : 0;
          const uPct = total > 0 ? (cat.unawareCount / total) * 100 : 0;
          const nPct = total > 0 ? (cat.nearMissCount / total) * 100 : 0;

          return (
            <div key={cat.category} className="issuer__chart-row">
              <div className="issuer__chart-label">{cat.category}</div>
              <div className="issuer__chart-bars" role="img" aria-label={`${cat.category}: ${mPct.toFixed(0)}% mismatched, ${uPct.toFixed(0)}% unaware, ${nPct.toFixed(0)}% near-miss`}>
                {mPct > 0 && (
                  <div
                    className="issuer__chart-segment issuer__chart-segment--mismatched"
                    style={{ width: `${mPct}%` }}
                  >
                    {mPct > 10 ? `${mPct.toFixed(0)}%` : ''}
                  </div>
                )}
                {uPct > 0 && (
                  <div
                    className="issuer__chart-segment issuer__chart-segment--unaware"
                    style={{ width: `${uPct}%` }}
                  >
                    {uPct > 10 ? `${uPct.toFixed(0)}%` : ''}
                  </div>
                )}
                {nPct > 0 && (
                  <div
                    className="issuer__chart-segment issuer__chart-segment--nearmiss"
                    style={{ width: `${nPct}%` }}
                  >
                    {nPct > 10 ? `${nPct.toFixed(0)}%` : ''}
                  </div>
                )}
              </div>
              <div className="issuer__chart-value">{total.toLocaleString()}</div>
            </div>
          );
        })}

        {/* Legend */}
        <div className="issuer__chart-legend">
          <div className="issuer__legend-item">
            <div className="issuer__legend-dot" style={{ background: 'var(--color-mismatched)' }} />
            Mismatched ({formatCurrency(totalMismatchedValue)})
          </div>
          <div className="issuer__legend-item">
            <div className="issuer__legend-dot" style={{ background: 'var(--color-unaware)' }} />
            Unaware ({formatCurrency(totalUnawareValue)})
          </div>
          <div className="issuer__legend-item">
            <div className="issuer__legend-dot" style={{ background: 'var(--color-nearmiss)' }} />
            Near-miss ({formatCurrency(totalNearMissValue)})
          </div>
        </div>
      </div>

      {/* Drill-down table */}
      <div className="issuer__table-container">
        <h2 className="issuer__table-title">Structural Mismatch Detail</h2>
        <table className="issuer__table" role="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Mismatched</th>
              <th>Unaware</th>
              <th>Near-miss</th>
              <th>Mismatch Value</th>
              <th>Primary Mismatch Reason</th>
            </tr>
          </thead>
          <tbody>
            {filteredCategories.map(cat => (
              <tr key={cat.category}>
                <td style={{ fontWeight: 500 }}>{cat.category}</td>
                <td className="mono" style={{ color: 'var(--color-mismatched)' }}>{cat.mismatchedCount.toLocaleString()}</td>
                <td className="mono" style={{ color: 'var(--color-unaware)' }}>{cat.unawareCount.toLocaleString()}</td>
                <td className="mono" style={{ color: 'var(--color-nearmiss)' }}>{cat.nearMissCount.toLocaleString()}</td>
                <td className="mono">{formatCurrency(cat.mismatchedTotalValue)}</td>
                <td className="mismatch-reason">{cat.primaryMismatchReason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
