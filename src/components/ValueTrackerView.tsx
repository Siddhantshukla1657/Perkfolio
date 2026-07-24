import type { Benefit } from '../types';
import { formatCurrencyFull } from '../utils/helpers';
import { TrendingUp, DollarSign, Clock, Target, CheckCircle2 } from 'lucide-react';

interface ValueTrackerViewProps {
  benefits: Benefit[];
}

export function ValueTrackerView({ benefits }: ValueTrackerViewProps) {
  const sorted = [...benefits].sort((a, b) => b.unclaimedValue - a.unclaimedValue);
  const totalAllocated = benefits.reduce((s, b) => s + b.allocatedValue, 0);
  const totalClaimed = benefits.reduce((s, b) => s + b.usedValue, 0);
  const totalUnclaimed = benefits.reduce((s, b) => s + b.unclaimedValue, 0);
  const totalPotential = totalClaimed + totalUnclaimed; // same as totalAllocated

  // Value recovery opportunities sorted by unclaimed desc
  const opportunities = sorted.filter(b => b.unclaimedValue > 0);
  const recovered = sorted.filter(b => b.unclaimedValue === 0);

  // Monthly cadence simulation (mock last 6 months)
  const months = ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  const claimedSim = [320, 480, 290, 620, 510, totalClaimed];
  const maxSim = Math.max(...claimedSim, 1);

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="page-header__left">
          <TrendingUp size={18} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="page-header__title">Value Tracker</h1>
            <p className="page-header__sub">Benefit utilization history and recovery opportunities</p>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="kpi-row">
        <div className="kpi-card kpi-card--primary">
          <div className="kpi-label"><DollarSign size={12} />Total Portfolio Value</div>
          <div className="kpi-value">{formatCurrencyFull(totalAllocated)}</div>
          <div className="kpi-sub">Full allocation this period</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Target size={12} />Value Claimed</div>
          <div className="kpi-value kpi-value--success">{formatCurrencyFull(totalClaimed)}</div>
          <div className="kpi-sub" style={{ color: 'var(--success)' }}>
            {totalPotential > 0 ? ((totalClaimed / totalPotential) * 100).toFixed(1) : 0}% capture rate
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Clock size={12} />Value at Risk</div>
          <div className="kpi-value kpi-value--nearmiss">{formatCurrencyFull(totalUnclaimed)}</div>
          <div className="kpi-sub" style={{ color: 'var(--nearmiss)' }}>{opportunities.length} opportunities pending</div>
        </div>
        <div className="kpi-card kpi-card--accent">
          <div className="kpi-label" style={{ color: 'var(--accent)' }}>Recovery Potential</div>
          <div className="kpi-value kpi-value--accent">
            {totalPotential > 0 ? ((totalUnclaimed / totalPotential) * 100).toFixed(0) : 0}%
          </div>
          <div className="kpi-sub" style={{ color: 'var(--accent)' }}>of portfolio recoverable</div>
        </div>
      </div>

      <div className="value-tracker__body">
        {/* Sparkline Chart */}
        <div className="value-chart-card">
          <div className="value-chart-card__title">
            <TrendingUp size={14} style={{ color: 'var(--accent)' }} />
            Claimed Value — Monthly Trend
          </div>
          <div className="value-chart">
            {months.map((m, i) => {
              const h = Math.round((claimedSim[i] / maxSim) * 100);
              const isLatest = i === months.length - 1;
              return (
                <div key={m} className="value-chart__col">
                  <div className="value-chart__bar-wrap">
                    <div
                      className="value-chart__bar"
                      style={{
                        height: `${h}%`,
                        background: isLatest ? 'var(--accent)' : 'rgba(0,212,170,0.25)',
                        boxShadow: isLatest ? '0 0 10px var(--accent)50' : 'none',
                      }}
                    />
                  </div>
                  <div className="value-chart__amount">${claimedSim[i]}</div>
                  <div className="value-chart__month">{m}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recovery Opportunities */}
        <div className="value-opps-card">
          <div className="value-opps-card__title">
            <Target size={14} style={{ color: 'var(--nearmiss)' }} />
            Recovery Opportunities ({opportunities.length})
          </div>
          <div className="value-opps-list">
            {opportunities.map((b, i) => {
              const pct = totalUnclaimed > 0 ? (b.unclaimedValue / totalUnclaimed) * 100 : 0;
              return (
                <div key={b.id} className="value-opp-row">
                  <div className="value-opp-row__rank">#{i + 1}</div>
                  <div className="value-opp-row__info">
                    <div className="value-opp-row__name">{b.name}</div>
                    <div className="value-opp-row__meta">{b.category} · {b.daysToExpiry}d left · {b.classification}</div>
                    <div className="value-opp-row__bar-track">
                      <div
                        className="value-opp-row__bar-fill"
                        style={{
                          width: `${pct}%`,
                          background: b.daysToExpiry <= 14 ? 'var(--danger)' : 'var(--nearmiss)',
                        }}
                      />
                    </div>
                  </div>
                  <div className="value-opp-row__val" style={{ color: b.daysToExpiry <= 14 ? 'var(--danger)' : 'var(--nearmiss)' }}>
                    {formatCurrencyFull(b.unclaimedValue)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Fully Claimed */}
      {recovered.length > 0 && (
        <div className="issuer-table-card">
          <div className="issuer-table-card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CheckCircle2 size={15} style={{ color: 'var(--success)' }} />
            Fully Claimed Benefits ({recovered.length})
          </div>
          <table className="issuer-table">
            <thead>
              <tr>
                <th>Benefit</th>
                <th>Category</th>
                <th>Card</th>
                <th>Value Claimed</th>
                <th>Expiry</th>
              </tr>
            </thead>
            <tbody>
              {recovered.map(b => (
                <tr key={b.id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{b.name}</td>
                  <td>{b.category}</td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>{b.cardProduct}</td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--success)', fontWeight: 700 }}>
                    {formatCurrencyFull(b.allocatedValue)}
                  </td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>{b.expiryDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
