import type { IssuerCategorySummary, IssuerCardSummary } from '../types';
import { formatCurrencyFull } from '../utils/helpers';
import { Terminal, Code2, Play, CheckCircle2 } from 'lucide-react';

interface RuleEngineViewProps {
  categorySummary: IssuerCategorySummary[];
  cardSummary: IssuerCardSummary[];
}

const RULE_DEFINITIONS = [
  {
    id: 'RE-001',
    name: 'Unaware Classifier',
    version: 'v2.1.4',
    trigger: 'benefit.hasActivity === false AND benefit.historicalUnclaimedPeriods >= 2',
    output: 'classification = "Unaware"',
    description: 'Flags benefits where member has never engaged or claimed despite repeated cycles.',
    status: 'running' as const,
    executions: 1247,
    hitRate: 34,
  },
  {
    id: 'RE-002',
    name: 'Near-Miss Detector',
    version: 'v1.8.0',
    trigger: 'benefit.usedValue > 0 AND benefit.unclaimedValue > 0 AND benefit.daysToExpiry <= 30',
    output: 'classification = "Near-miss"',
    description: 'Identifies benefits with partial usage approaching expiry — high-priority for nudge.',
    status: 'running' as const,
    executions: 892,
    hitRate: 28,
  },
  {
    id: 'RE-003',
    name: 'Mismatch Resolver',
    version: 'v3.0.1',
    trigger: 'transaction.category != benefit.category AND confidenceScore >= 0.85',
    output: 'classification = "Mismatched", reclassify = true',
    description: 'Detects merchant category mismatches that prevent automatic benefit activation.',
    status: 'running' as const,
    executions: 456,
    hitRate: 19,
  },
  {
    id: 'RE-004',
    name: 'Confidence Dampener',
    version: 'v1.2.0',
    trigger: 'confidenceScore < 0.70',
    output: 'nudge.priority = "LOW", nudge.requiresReview = true',
    description: 'Low-confidence classifications are deprioritized and flagged for human review.',
    status: 'paused' as const,
    executions: 203,
    hitRate: 8,
  },
  {
    id: 'RE-005',
    name: 'High-Value Accelerator',
    version: 'v2.3.0',
    trigger: 'benefit.unclaimedValue >= 500 AND benefit.daysToExpiry <= 14',
    output: 'nudge.priority = "CRITICAL", nudge.channel = ["push", "email", "sms"]',
    description: 'Escalates high-value expiring benefits across all available communication channels.',
    status: 'running' as const,
    executions: 189,
    hitRate: 6,
  },
];

export function RuleEngineView({ categorySummary, cardSummary }: RuleEngineViewProps) {
  const totalExecs = RULE_DEFINITIONS.reduce((s, r) => s + r.executions, 0);
  const runningRules = RULE_DEFINITIONS.filter(r => r.status === 'running');

  return (
    <div className="page-content">
      <div className="page-header">
        <div className="page-header__left">
          <Terminal size={18} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="page-header__title">Rule Engine</h1>
            <p className="page-header__sub">Issuer-side classification rules, triggers, and execution logs</p>
          </div>
        </div>
        <div className="risk-score-pill" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          <Play size={12} />
          <span>{runningRules.length} Rules Running</span>
        </div>
      </div>

      {/* Engine KPIs */}
      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label"><Terminal size={12} />Rules Defined</div>
          <div className="kpi-value kpi-value--accent">{RULE_DEFINITIONS.length}</div>
          <div className="kpi-sub">{runningRules.length} active</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Play size={12} />Total Executions</div>
          <div className="kpi-value">{totalExecs.toLocaleString()}</div>
          <div className="kpi-sub">This billing cycle</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label"><Code2 size={12} />Avg Hit Rate</div>
          <div className="kpi-value kpi-value--unaware">
            {(RULE_DEFINITIONS.reduce((s, r) => s + r.hitRate, 0) / RULE_DEFINITIONS.length).toFixed(0)}%
          </div>
          <div className="kpi-sub">Across all active rules</div>
        </div>
        <div className="kpi-card kpi-card--primary">
          <div className="kpi-label">Issuer Categories Monitored</div>
          <div className="kpi-value">{categorySummary.length}</div>
          <div className="kpi-sub">{cardSummary.length} card products tracked</div>
        </div>
      </div>

      {/* Rule Definitions */}
      <div className="rule-engine__definitions">
        {RULE_DEFINITIONS.map(rule => (
          <div key={rule.id} className={`rule-engine-card ${rule.status === 'paused' ? 'rule-engine-card--paused' : ''}`}>
            <div className="rule-engine-card__header">
              <div className="rule-engine-card__left">
                <span className="rule-engine-card__id">{rule.id}</span>
                <span className="rule-engine-card__name">{rule.name}</span>
                <span className="rule-engine-card__version">{rule.version}</span>
              </div>
              <div className="rule-engine-card__right">
                <div className={`rule-engine-card__status ${rule.status === 'running' ? 'rule-engine-card__status--running' : 'rule-engine-card__status--paused'}`}>
                  {rule.status === 'running'
                    ? <><span className="rule-engine-status-dot" />RUNNING</>
                    : <>PAUSED</>
                  }
                </div>
              </div>
            </div>

            <div className="rule-engine-card__desc">{rule.description}</div>

            <div className="rule-engine-card__code-block">
              <div className="rule-engine-card__code-label">TRIGGER</div>
              <code className="rule-engine-card__code">{rule.trigger}</code>
            </div>

            <div className="rule-engine-card__code-block rule-engine-card__code-block--output">
              <div className="rule-engine-card__code-label" style={{ color: 'var(--accent)' }}>OUTPUT</div>
              <code className="rule-engine-card__code" style={{ color: 'var(--accent)' }}>{rule.output}</code>
            </div>

            <div className="rule-engine-card__stats">
              <div className="rule-engine-card__stat">
                <CheckCircle2 size={12} style={{ color: 'var(--success)' }} />
                {rule.executions.toLocaleString()} executions
              </div>
              <div className="rule-engine-card__stat">
                Hit rate: <strong style={{ color: 'var(--text-primary)' }}>{rule.hitRate}%</strong>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Issuer Category table */}
      <div className="issuer-table-card">
        <div className="issuer-table-card__title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Terminal size={14} style={{ color: 'var(--text-faint)' }} />
          Issuer Category Intelligence
        </div>
        <table className="issuer-table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Members</th>
              <th>Unaware Value</th>
              <th>Near-Miss Value</th>
              <th>Mismatched Value</th>
              <th>Primary Mismatch Reason</th>
            </tr>
          </thead>
          <tbody>
            {categorySummary.map(c => (
              <tr key={c.category}>
                <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{c.category}</td>
                <td style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{c.totalMembers.toLocaleString()}</td>
                <td style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--unaware)' }}>{formatCurrencyFull(c.unawareTotalValue)}</td>
                <td style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--nearmiss)' }}>{formatCurrencyFull(c.nearMissTotalValue)}</td>
                <td style={{ fontFamily: 'IBM Plex Mono, monospace', color: 'var(--mismatched)' }}>{formatCurrencyFull(c.mismatchedTotalValue)}</td>
                <td className="reason-cell">{c.primaryMismatchReason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
