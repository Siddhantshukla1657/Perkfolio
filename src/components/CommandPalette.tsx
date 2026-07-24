import { useState, useEffect, useRef, useCallback } from 'react';
import type { Benefit } from '../types';
import { formatCurrency, getClassificationCSSClass } from '../utils/helpers';
import { Search, ArrowRight, LayoutDashboard, BarChart3 } from 'lucide-react';

interface CommandPaletteProps {
  benefits: Benefit[];
  onSelectBenefit: (benefitId: string) => void;
  onSwitchView: (view: 'member' | 'issuer') => void;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  section: string;
  meta?: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandPalette({ benefits, onSelectBenefit, onSwitchView, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Build command items
  const items: CommandItem[] = [
    // Navigation commands
    {
      id: 'nav-member',
      label: 'Go to Member Dashboard',
      section: 'Navigation',
      icon: <LayoutDashboard size={14} />,
      action: () => { onSwitchView('member'); onClose(); },
    },
    {
      id: 'nav-issuer',
      label: 'Go to Issuer Analytics',
      section: 'Navigation',
      icon: <BarChart3 size={14} />,
      action: () => { onSwitchView('issuer'); onClose(); },
    },
    // Benefit items
    ...benefits.map(b => ({
      id: b.id,
      label: b.name,
      section: 'Benefits',
      meta: `${formatCurrency(b.unclaimedValue)} · ${b.daysToExpiry}d`,
      icon: <span className={`classification-tag classification-tag--${getClassificationCSSClass(b.classification)}`} style={{ fontSize: '9px', padding: '1px 4px' }}>{b.classification}</span>,
      action: () => { onSelectBenefit(b.id); onClose(); },
    })),
  ];

  const filtered = query.trim()
    ? items.filter(item =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.section.toLowerCase().includes(query.toLowerCase())
      )
    : items;

  // Group by section
  const sections = new Map<string, CommandItem[]>();
  filtered.forEach(item => {
    const arr = sections.get(item.section) || [];
    arr.push(item);
    sections.set(item.section, arr);
  });

  const flatFiltered = filtered;

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex(prev => Math.min(prev + 1, flatFiltered.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (flatFiltered[focusedIndex]) {
          flatFiltered[focusedIndex].action();
        }
        break;
    }
  }, [flatFiltered, focusedIndex, onClose]);

  useEffect(() => {
    setFocusedIndex(0);
  }, [query]);

  return (
    <div className="cmd-overlay" role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="cmd-overlay__backdrop" onClick={onClose} />
      <div className="cmd-palette" onKeyDown={handleKeyDown}>
        <div className="cmd-palette__input-wrap">
          <Search size={16} className="cmd-palette__input-icon" />
          <input
            ref={inputRef}
            className="cmd-palette__input"
            type="text"
            placeholder="Search benefits, navigate…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label="Search command palette"
          />
        </div>

        <div className="cmd-palette__results" role="listbox">
          {flatFiltered.length === 0 && (
            <div className="cmd-palette__empty">No results for "{query}"</div>
          )}

          {Array.from(sections.entries()).map(([sectionName, sectionItems]) => (
            <div key={sectionName}>
              <div className="cmd-palette__section-label">{sectionName}</div>
              {sectionItems.map(item => {
                const globalIndex = flatFiltered.indexOf(item);
                return (
                  <div
                    key={item.id}
                    className={`cmd-palette__item ${globalIndex === focusedIndex ? 'cmd-palette__item--focused' : ''}`}
                    onClick={item.action}
                    role="option"
                    aria-selected={globalIndex === focusedIndex}
                  >
                    <div className="cmd-palette__item-icon">{item.icon}</div>
                    <div className="cmd-palette__item-text">{item.label}</div>
                    {item.meta && <div className="cmd-palette__item-meta">{item.meta}</div>}
                    <ArrowRight size={12} style={{ color: 'var(--text-tertiary)' }} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="cmd-palette__footer">
          <span><kbd>↑↓</kbd> navigate</span>
          <span><kbd>↵</kbd> select</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </div>
  );
}
