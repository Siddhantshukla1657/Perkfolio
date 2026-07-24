import type { Benefit, BenefitCategory } from '../types';
import { formatCurrencyFull } from '../utils/helpers';
import { Layers, CheckCircle2, AlertCircle, Plane, Car, Smartphone, ShoppingBag, Compass, ShieldCheck } from 'lucide-react';

interface SmartLayersViewProps {
  benefits: Benefit[];
}

const LAYER_COLORS: Record<string, string> = {
  'Travel & Lodging': 'var(--unaware)',
  'Car Rental & Transit': '#818cf8',
  'Device & Technology': 'var(--nearmiss)',
  'Retail & Purchase Protection': 'var(--danger)',
  'Lifestyle & Memberships': '#a78bfa',
  'Protection & Warranty': 'var(--success)',
};

function getLayerIcon(category: string, size = 16) {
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

export function SmartLayersView({ benefits }: SmartLayersViewProps) {
  // Group benefits by category
  const categoryMap = new Map<BenefitCategory, Benefit[]>();
  for (const b of benefits) {
    if (!categoryMap.has(b.category)) categoryMap.set(b.category, []);
    categoryMap.get(b.category)!.push(b);
  }

  const totalAllocated = benefits.reduce((s, b) => s + b.allocatedValue, 0);

  const layers = Array.from(categoryMap.entries()).map(([cat, items]) => {
    const allocated = items.reduce((s, b) => s + b.allocatedValue, 0);
    const unclaimed = items.reduce((s, b) => s + b.unclaimedValue, 0);
    const used = items.reduce((s, b) => s + b.usedValue, 0);
    const utilizationPct = allocated > 0 ? (used / allocated) * 100 : 0;
    const unclaimedPct = allocated > 0 ? (unclaimed / allocated) * 100 : 0;
    const portfolioShare = totalAllocated > 0 ? (allocated / totalAllocated) * 100 : 0;
    const color = LAYER_COLORS[cat] || 'var(--accent)';
    return { cat, items, allocated, unclaimed, used, utilizationPct, unclaimedPct, portfolioShare, color };
  }).sort((a, b) => b.allocated - a.allocated);

  return (
    <div className="page-content">
      {/* Header */}
      <div className="page-header">
        <div className="page-header__left">
          <Layers size={18} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="page-header__title">Smart Layers</h1>
            <p className="page-header__sub">Category-level benefit stacking and utilization analysis</p>
          </div>
        </div>
      </div>

      {/* Portfolio Composition Bar */}
      <div className="smart-layers__composition-panel">
        <div className="smart-layers__comp-header">
          <span className="smart-layers__comp-title">Portfolio Composition</span>
          <span className="smart-layers__comp-total">{formatCurrencyFull(totalAllocated)} total allocated</span>
        </div>
        <div className="smart-layers__comp-bar">
          {layers.map(l => (
            <div
              key={l.cat}
              className="smart-layers__comp-seg"
              style={{ width: `${l.portfolioShare}%`, background: l.color }}
              title={`${l.cat}: ${l.portfolioShare.toFixed(1)}%`}
            />
          ))}
        </div>
        <div className="smart-layers__comp-legend">
          {layers.map(l => (
            <div key={l.cat} className="smart-layers__comp-legend-item">
              <span style={{ width: 8, height: 8, borderRadius: 2, background: l.color, display: 'inline-block', flexShrink: 0 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {getLayerIcon(l.cat, 13)}
                {l.cat}
              </span>
              <span style={{ color: 'var(--text-faint)', fontFamily: 'IBM Plex Mono, monospace', fontSize: 11 }}>{l.portfolioShare.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Layer Cards Grid */}
      <div className="smart-layers__grid">
        {layers.map(l => (
          <div key={l.cat} className="smart-layer-card" style={{ borderTopColor: l.color }}>
            <div className="smart-layer-card__header">
              <span className="smart-layer-card__icon" style={{ display: 'flex', alignItems: 'center', color: l.color }}>
                {getLayerIcon(l.cat, 18)}
              </span>
              <div className="smart-layer-card__title">{l.cat}</div>
              <span className="smart-layer-card__count">{l.items.length} benefits</span>
            </div>

            <div className="smart-layer-card__kpis">
              <div className="smart-layer-card__kpi">
                <div className="smart-layer-card__kpi-label">Allocated</div>
                <div className="smart-layer-card__kpi-value">{formatCurrencyFull(l.allocated)}</div>
              </div>
              <div className="smart-layer-card__kpi">
                <div className="smart-layer-card__kpi-label">Utilized</div>
                <div className="smart-layer-card__kpi-value" style={{ color: 'var(--success)' }}>{formatCurrencyFull(l.used)}</div>
              </div>
              <div className="smart-layer-card__kpi">
                <div className="smart-layer-card__kpi-label">Unclaimed</div>
                <div className="smart-layer-card__kpi-value" style={{ color: l.unclaimed > 0 ? 'var(--nearmiss)' : 'var(--success)' }}>
                  {formatCurrencyFull(l.unclaimed)}
                </div>
              </div>
            </div>

            {/* Utilization bar */}
            <div className="smart-layer-card__bar-wrap">
              <div className="smart-layer-card__bar-labels">
                <span>Utilization</span>
                <span style={{ fontFamily: 'IBM Plex Mono, monospace', color: l.color }}>{l.utilizationPct.toFixed(0)}%</span>
              </div>
              <div className="smart-layer-card__bar-track">
                <div
                  className="smart-layer-card__bar-fill"
                  style={{ width: `${l.utilizationPct}%`, background: l.color, boxShadow: `0 0 6px ${l.color}50` }}
                />
                {l.unclaimedPct > 0 && (
                  <div
                    className="smart-layer-card__bar-unclaimed"
                    style={{ width: `${l.unclaimedPct}%`, background: `${l.color}40` }}
                  />
                )}
              </div>
            </div>

            {/* Benefit list */}
            <div className="smart-layer-card__benefits">
              {l.items.map(b => (
                <div key={b.id} className="smart-layer-card__benefit-row">
                  {b.unclaimedValue === 0
                    ? <CheckCircle2 size={12} style={{ color: 'var(--success)', flexShrink: 0 }} />
                    : <AlertCircle size={12} style={{ color: l.color, flexShrink: 0 }} />
                  }
                  <span className="smart-layer-card__benefit-name">{b.name}</span>
                  <span className="smart-layer-card__benefit-val" style={{ color: b.unclaimedValue > 0 ? l.color : 'var(--success)' }}>
                    {formatCurrencyFull(b.unclaimedValue > 0 ? b.unclaimedValue : b.allocatedValue)}
                  </span>
                  <span className="smart-layer-card__benefit-days" style={{ color: b.daysToExpiry <= 14 ? 'var(--danger)' : 'var(--text-faint)' }}>
                    {b.daysToExpiry}d
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
