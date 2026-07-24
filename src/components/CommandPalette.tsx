import { useState, useEffect, useRef, useCallback } from 'react';
import type { Benefit } from '../types';
import { formatCurrencyFull, getClassificationCSSClass } from '../utils/helpers';
import { Search, LayoutDashboard, BarChart3, Zap, X } from 'lucide-react';

interface CommandPaletteProps {
  benefits: Benefit[];
  onClose: () => void;
  onViewChange: (view: 'member' | 'issuer') => void;
  onSimulate: () => void;
}

type CmdItem =
  | { type: 'nav'; label: string; icon: typeof LayoutDashboard; action: () => void }
  | { type: 'benefit'; benefit: Benefit; action: () => void };

export function CommandPalette({ benefits, onClose, onViewChange, onSimulate }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const navItems: CmdItem[] = [
    { type: 'nav', label: 'Member Portfolio', icon: LayoutDashboard, action: () => { onViewChange('member'); onClose(); } },
    { type: 'nav', label: 'Analytics Terminal', icon: BarChart3, action: () => { onViewChange('issuer'); onClose(); } },
    { type: 'nav', label: 'Run Simulation', icon: Zap, action: () => { onSimulate(); onClose(); } },
  ];

  const matchingBenefits: CmdItem[] = query.length > 1
    ? benefits
        .filter(b => b.name.toLowerCase().includes(query.toLowerCase()) || b.category.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 6)
        .map(b => ({ type: 'benefit' as const, benefit: b, action: onClose }))
    : [];

  const allItems: CmdItem[] = query.length > 1
    ? matchingBenefits
    : navItems;

  const handleKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocused(f => Math.min(f + 1, allItems.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setFocused(f => Math.max(f - 1, 0)); }
    else if (e.key === 'Enter' && allItems[focused]) { allItems[focused].action(); }
    else if (e.key === 'Escape') { onClose(); }
  }, [allItems, focused, onClose]);

  return (
    <div className="cmd-overlay" onClick={onClose}>
      <div className="cmd-palette" onClick={e => e.stopPropagation()}>
        {/* Input */}
        <div className="cmd-palette__input-row">
          <Search size={14} />
          <input
            ref={inputRef}
            className="cmd-palette__input"
            placeholder="Search benefits, navigate views..."
            value={query}
            onChange={e => { setQuery(e.target.value); setFocused(0); }}
            onKeyDown={handleKey}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              style={{ background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Results */}
        <div className="cmd-palette__results">
          {allItems.length === 0 && (
            <div className="cmd-palette__empty">No results for "{query}"</div>
          )}

          {query.length <= 1 && navItems.length > 0 && (
            <>
              <div className="cmd-palette__section">Navigation</div>
              {navItems.map((item, i) => {
                if (item.type !== 'nav') return null;
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`cmd-palette__item ${focused === i ? 'cmd-palette__item--focused' : ''}`}
                    onClick={item.action}
                    onMouseEnter={() => setFocused(i)}
                  >
                    <Icon size={13} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />
                    <span className="cmd-palette__item-label">{item.label}</span>
                    <span className="cmd-palette__item-meta">
                      {item.label === 'Run Simulation' ? '⌘S' : ''}
                    </span>
                  </div>
                );
              })}
            </>
          )}

          {matchingBenefits.length > 0 && (
            <>
              <div className="cmd-palette__section">Benefits ({matchingBenefits.length})</div>
              {matchingBenefits.map((item, i) => {
                if (item.type !== 'benefit') return null;
                const { benefit } = item;
                const clsKey = getClassificationCSSClass(benefit.classification);
                const badgeClass = clsKey === 'near-miss' ? 'nearmiss' : clsKey;
                return (
                  <div
                    key={benefit.id}
                    className={`cmd-palette__item ${focused === i ? 'cmd-palette__item--focused' : ''}`}
                    onClick={item.action}
                    onMouseEnter={() => setFocused(i)}
                  >
                    <span className={`badge badge--${badgeClass}`} style={{ flexShrink: 0 }}>
                      {benefit.classification}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="cmd-palette__item-label" style={{ fontSize: 12 }}>{benefit.name}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-faint)', fontFamily: 'IBM Plex Mono, monospace' }}>
                        {benefit.category} · {formatCurrencyFull(benefit.unclaimedValue)} unclaimed
                      </div>
                    </div>
                    <span className="cmd-palette__item-meta" style={{ flexShrink: 0 }}>
                      {benefit.daysToExpiry}d left
                    </span>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="cmd-palette__footer">
          <span><kbd>↑↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Select</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}
