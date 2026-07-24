import type { Benefit } from '../types';
import { formatCurrencyFull, getClassificationCSSClass } from '../utils/helpers';
import { ShieldCheck, AlertCircle, TrendingDown, Activity } from 'lucide-react';

interface RiskProfileViewProps {
  benefits: Benefit[];
}

function RiskGauge({ value, max, color, label }: { value: number; max: number; color: string; label: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference * (1 - pct / 100);

  return (
    <div className="risk-gauge">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        <circle
          cx="65" cy="65" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.16,1,0.3,1)', filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
        <text x="65" y="60" textAnchor="middle" fill="var(--text-primary)" fontSize="18" fontWeight="700" fontFamily="'IBM Plex Mono',monospace">
          {pct.toFixed(0)}%
        </text>
        <text x="65" y="78" textAnchor="middle" fill="var(--text-faint)" fontSize="9" fontFamily="'IBM Plex Mono',monospace" textDecoration="uppercase">
          {label}
        </text>
      </svg>
    </div>
  );
}

export function RiskProfileView({ benefits }: RiskProfileViewProps) {
  const totalAllocated = benefits.reduce((s, b) => s + b.allocatedValue, 0);
  const totalUnclaimed = benefits.reduce((s, b) => s + b.unclaimedValue, 0);

  const byBucket = {
    Unaware: benefits.filter(b => b.classification === 'Unaware'),
    'Near-miss': benefits.filter(b => b.classification === 'Near-miss'),
    Mismatched: benefits.filter(b => b.classification === 'Mismatched'),
  };

  const unawareVal = byBucket.Unaware.reduce((s, b) => s + b.unclaimedValue, 0);
  const nearmissVal = byBucket['Near-miss'].reduce((s, b) => s + b.unclaimedValue, 0);
  const mismatchedVal = byBucket.Mismatched.reduce((s, b) => s + b.unclaimedValue, 0);

  const urgentBenefits = benefits.filter(b => b.daysToExpiry <= 14 && b.unclaimedValue > 0)
    .sort((a, b) => a.daysToExpiry - b.daysToExpiry);

  const riskScore = totalAllocated > 0
    ? Math.round(((unawareVal * 1.0 + nearmissVal * 0.7 + mismatchedVal * 0.5) / totalAllocated) * 100)
    : 0;

  const riskLevel = riskScore >= 40 ? 'HIGH' : riskScore >= 20 ? 'MEDIUM' : 'LOW';
  const riskColor = riskScore >= 40 ? 'var(--danger)' : riskScore >= 20 ? 'var(--nearmiss)' : 'var(--success)';

  return (
    <div className="page-content">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header__left">
          <ShieldCheck size={18} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="page-header__title">Risk Profile</h1>
            <p className="page-header__sub">Benefit exposure analysis &amp; classification breakdown</p>
          </div>
        </div>
        <div className="risk-score-pill" style={{ borderColor: riskColor, color: riskColor }}>
          <Activity size={14} />
          <span>Risk Level: {riskLevel}</span>
        </div>
      </div>

      {/* Top KPI + Gauges Row */}
      <div className="risk-top-grid">
        {/* Overall Risk Score */}
        <div className="risk-score-card">
          <div className="risk-score-card__label">OVERALL RISK SCORE</div>
          <div className="risk-score-card__value" style={{ color: riskColor }}>{riskScore}</div>
          <div className="risk-score-card__sub">/ 100 composite exposure</div>
          <div className="risk-meter">
            <div className="risk-meter__track">
              <div className="risk-meter__fill" style={{ width: `${riskScore}%`, background: riskColor, boxShadow: `0 0 10px ${riskColor}60` }} />
            </div>
            <div className="risk-meter__labels">
              <span>LOW</span><span>MED</span><span>HIGH</span>
            </div>
          </div>
          <div className="risk-score-card__breakdown">
            <div><span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--unaware)', marginRight: 6 }} /> Unaware: {formatCurrencyFull(unawareVal)}</div>
            <div><span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--nearmiss)', marginRight: 6 }} /> Near-miss: {formatCurrencyFull(nearmissVal)}</div>
            <div><span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--mismatched)', marginRight: 6 }} /> Mismatched: {formatCurrencyFull(mismatchedVal)}</div>
          </div>
        </div>

        {/* Gauges */}
        <div className="risk-gauges-grid">
          <div className="risk-gauge-wrap">
            <RiskGauge value={unawareVal} max={totalAllocated} color="var(--unaware)" label="UNAWARE" />
            <div className="risk-gauge-label">{formatCurrencyFull(unawareVal)} at risk</div>
            <div className="risk-gauge-count">{byBucket.Unaware.length} benefits</div>
          </div>
          <div className="risk-gauge-wrap">
            <RiskGauge value={nearmissVal} max={totalAllocated} color="var(--nearmiss)" label="NEAR-MISS" />
            <div className="risk-gauge-label">{formatCurrencyFull(nearmissVal)} at risk</div>
            <div className="risk-gauge-count">{byBucket['Near-miss'].length} benefits</div>
          </div>
          <div className="risk-gauge-wrap">
            <RiskGauge value={mismatchedVal} max={totalAllocated} color="var(--mismatched)" label="MISMATCH" />
            <div className="risk-gauge-label">{formatCurrencyFull(mismatchedVal)} at risk</div>
            <div className="risk-gauge-count">{byBucket.Mismatched.length} benefits</div>
          </div>
          <div className="risk-gauge-wrap">
            <RiskGauge value={totalAllocated - totalUnclaimed} max={totalAllocated} color="var(--success)" label="CLAIMED" />
            <div className="risk-gauge-label">{formatCurrencyFull(totalAllocated - totalUnclaimed)} claimed</div>
            <div className="risk-gauge-count">{benefits.filter(b => b.unclaimedValue === 0).length} complete</div>
          </div>
        </div>
      </div>

      {/* Urgent Expiry Alerts */}
      {urgentBenefits.length > 0 && (
        <div className="risk-alerts-panel">
          <div className="risk-alerts-panel__header">
            <AlertCircle size={14} style={{ color: 'var(--danger)' }} />
            <span>Expiring Within 14 Days — Immediate Action Required</span>
            <span className="risk-alerts-count">{urgentBenefits.length}</span>
          </div>
          <div className="risk-alerts-list">
            {urgentBenefits.map(b => (
              <div key={b.id} className="risk-alert-row">
                <div className="risk-alert-row__name">{b.name}</div>
                <div className="risk-alert-row__cat">{b.category}</div>
                <div className="risk-alert-row__val" style={{ color: 'var(--nearmiss)' }}>
                  {formatCurrencyFull(b.unclaimedValue)}
                </div>
                <div className="risk-alert-row__days" style={{ color: 'var(--danger)' }}>
                  {b.daysToExpiry}d left
                </div>
                <span className={`badge badge--${getClassificationCSSClass(b.classification) === 'near-miss' ? 'nearmiss' : getClassificationCSSClass(b.classification)}`}>
                  {b.classification}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bucket Breakdown Table */}
      <div className="issuer-table-card">
        <div className="issuer-table-card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TrendingDown size={14} style={{ color: 'var(--text-faint)' }} />
          Classification Bucket Breakdown
        </div>
        <table className="issuer-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>Classification</th>
              <th>Count</th>
              <th>Total Allocated</th>
              <th>Unclaimed Value</th>
              <th>Avg Confidence</th>
              <th>% of Portfolio</th>
            </tr>
          </thead>
          <tbody>
            {(['Unaware', 'Near-miss', 'Mismatched'] as const).map(bucket => {
              const items = byBucket[bucket];
              const val = items.reduce((s, b) => s + b.unclaimedValue, 0);
              const alloc = items.reduce((s, b) => s + b.allocatedValue, 0);
              const avgConf = items.length > 0
                ? (items.reduce((s, b) => s + b.confidenceScore, 0) / items.length * 100).toFixed(0)
                : '0';
              const pct = totalAllocated > 0 ? ((alloc / totalAllocated) * 100).toFixed(1) : '0';
              const clsKey = bucket === 'Near-miss' ? 'nearmiss' : bucket.toLowerCase();
              const color = bucket === 'Unaware' ? 'var(--unaware)' : bucket === 'Near-miss' ? 'var(--nearmiss)' : 'var(--mismatched)';
              return (
                <tr key={bucket}>
                  <td>
                    <span className={`badge badge--${clsKey}`}>{bucket}</span>
                  </td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 600, color: 'var(--text-primary)' }}>{items.length}</td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{formatCurrencyFull(alloc)}</td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', fontWeight: 700, color }}>{formatCurrencyFull(val)}</td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{avgConf}%</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.6s' }} />
                      </div>
                      <span style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: 'var(--text-primary)', width: 40, textAlign: 'right' }}>{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
