import type { Benefit } from '../types';
import { formatCurrencyFull } from '../utils/helpers';
import { SlidersHorizontal, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface MarginRulesViewProps {
  benefits: Benefit[];
}

// Simulate margin rules derived from benefit data
function buildMarginRules(benefits: Benefit[]) {
  const rules = [
    {
      id: 'MR-001',
      name: 'Near-Expiry Escalation',
      condition: 'daysToExpiry <= 14 AND unclaimedValue > 0',
      action: 'Escalate nudge priority to CRITICAL',
      matchCount: benefits.filter(b => b.daysToExpiry <= 14 && b.unclaimedValue > 0).length,
      status: 'active' as const,
      impact: benefits.filter(b => b.daysToExpiry <= 14 && b.unclaimedValue > 0).reduce((s, b) => s + b.unclaimedValue, 0),
    },
    {
      id: 'MR-002',
      name: 'High-Value Unaware Alert',
      condition: 'classification = "Unaware" AND allocatedValue >= 500',
      action: 'Send awareness nudge immediately',
      matchCount: benefits.filter(b => b.classification === 'Unaware' && b.allocatedValue >= 500).length,
      status: 'active' as const,
      impact: benefits.filter(b => b.classification === 'Unaware' && b.allocatedValue >= 500).reduce((s, b) => s + b.unclaimedValue, 0),
    },
    {
      id: 'MR-003',
      name: 'Repeat Unclaimed Suppression',
      condition: 'historicalUnclaimedPeriods >= 3',
      action: 'Suppress nudge — chronic non-claimer flag',
      matchCount: benefits.filter(b => b.historicalUnclaimedPeriods >= 3).length,
      status: 'active' as const,
      impact: 0,
    },
    {
      id: 'MR-004',
      name: 'Mismatched Category Override',
      condition: 'classification = "Mismatched" AND confidenceScore >= 0.9',
      action: 'Override to correct category and re-classify',
      matchCount: benefits.filter(b => b.classification === 'Mismatched' && b.confidenceScore >= 0.9).length,
      status: 'active' as const,
      impact: benefits.filter(b => b.classification === 'Mismatched' && b.confidenceScore >= 0.9).reduce((s, b) => s + b.unclaimedValue, 0),
    },
    {
      id: 'MR-005',
      name: 'Low-Confidence Deferral',
      condition: 'confidenceScore < 0.7',
      action: 'Defer nudge pending manual review',
      matchCount: benefits.filter(b => b.confidenceScore < 0.7).length,
      status: 'inactive' as const,
      impact: 0,
    },
    {
      id: 'MR-006',
      name: 'Full-Claim Auto-Resolve',
      condition: 'unclaimedValue = 0',
      action: 'Mark benefit as complete, suppress all nudges',
      matchCount: benefits.filter(b => b.unclaimedValue === 0).length,
      status: 'active' as const,
      impact: 0,
    },
  ];
  return rules;
}

export function MarginRulesView({ benefits }: MarginRulesViewProps) {
  const rules = buildMarginRules(benefits);
  const activeRules = rules.filter(r => r.status === 'active');
  const totalImpact = rules.reduce((s, r) => s + r.impact, 0);

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="page-header__left">
          <SlidersHorizontal size={18} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="page-header__title">Margin Rules</h1>
            <p className="page-header__sub">Nudge engine rules and benefit classification logic</p>
          </div>
        </div>
        <div className="margin-rules__stats">
          <span className="margin-rules__stat">
            <CheckCircle2 size={13} style={{ color: 'var(--success)' }} /> {activeRules.length} Active Rules
          </span>
          <span className="margin-rules__stat">
            <AlertCircle size={13} style={{ color: 'var(--nearmiss)' }} /> {formatCurrencyFull(totalImpact)} at stake
          </span>
        </div>
      </div>

      {/* Rule Cards */}
      <div className="margin-rules__grid">
        {rules.map(rule => (
          <div key={rule.id} className={`margin-rule-card ${rule.status === 'inactive' ? 'margin-rule-card--inactive' : ''}`}>
            <div className="margin-rule-card__header">
              <div className="margin-rule-card__id-badge">{rule.id}</div>
              <div className="margin-rule-card__name">{rule.name}</div>
              {rule.status === 'active'
                ? <CheckCircle2 size={15} style={{ color: 'var(--success)', marginLeft: 'auto', flexShrink: 0 }} />
                : <XCircle size={15} style={{ color: 'var(--text-faint)', marginLeft: 'auto', flexShrink: 0 }} />
              }
            </div>

            <div className="margin-rule-card__condition">
              <div className="margin-rule-card__condition-label">WHEN</div>
              <code className="margin-rule-card__condition-code">{rule.condition}</code>
            </div>

            <div className="margin-rule-card__action">
              <div className="margin-rule-card__action-label">THEN</div>
              <div className="margin-rule-card__action-text">{rule.action}</div>
            </div>

            <div className="margin-rule-card__footer">
              <div className="margin-rule-card__match">
                <AlertCircle size={11} style={{ color: rule.matchCount > 0 ? 'var(--accent)' : 'var(--text-faint)' }} />
                {rule.matchCount} matching benefits
              </div>
              {rule.impact > 0 && (
                <div className="margin-rule-card__impact">
                  {formatCurrencyFull(rule.impact)} impact
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Rule Evaluation Table */}
      <div className="issuer-table-card">
        <div className="issuer-table-card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-faint)' }} />
          Rule Evaluation Log — Current Benefits
        </div>
        <table className="issuer-table">
          <thead>
            <tr>
              <th>Benefit</th>
              <th>Rule Fired</th>
              <th>Classification</th>
              <th>Confidence</th>
              <th>Action Taken</th>
            </tr>
          </thead>
          <tbody>
            {benefits.slice(0, 10).map(b => {
              const clsKey = b.classification === 'Near-miss' ? 'nearmiss' : b.classification.toLowerCase();
              return (
                <tr key={b.id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.name}
                  </td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: 11, color: '#7dd3fc', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.ruleFired}
                  </td>
                  <td>
                    <span className={`badge badge--${clsKey}`}>{b.classification}</span>
                  </td>
                  <td style={{ fontFamily: 'IBM Plex Mono, monospace', color: b.confidenceScore >= 0.9 ? 'var(--success)' : b.confidenceScore >= 0.7 ? 'var(--nearmiss)' : 'var(--danger)' }}>
                    {(b.confidenceScore * 100).toFixed(0)}%
                  </td>
                  <td style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                    {b.nudge ? 'Nudge generated' : 'No action'}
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
