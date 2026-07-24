import type { ViewMode } from '../types';
import { Zap, BarChart3, LayoutDashboard, Search } from 'lucide-react';

interface HeaderProps {
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
  onSimulate: () => void;
  onCommandPalette: () => void;
}

export function Header({ viewMode, onViewChange, onSimulate, onCommandPalette }: HeaderProps) {
  return (
    <header className="header" role="banner">
      <div className="header__inner">
        <div className="header__brand">
          <div className="header__logo">
            <Zap size={18} className="header__logo-icon" />
            <span>PERKFOLIO</span>
          </div>
          <span className="header__status">PHASE 1 · DEMO</span>
        </div>

        <nav className="header__nav" role="navigation" aria-label="Main navigation">
          <div className="header__view-toggle" role="tablist" aria-label="View mode">
            <button
              role="tab"
              aria-selected={viewMode === 'member'}
              className={`header__view-btn ${viewMode === 'member' ? 'header__view-btn--active' : ''}`}
              onClick={() => onViewChange('member')}
            >
              <LayoutDashboard size={14} />
              Member Dashboard
            </button>
            <button
              role="tab"
              aria-selected={viewMode === 'issuer'}
              className={`header__view-btn ${viewMode === 'issuer' ? 'header__view-btn--active' : ''}`}
              onClick={() => onViewChange('issuer')}
            >
              <BarChart3 size={14} />
              Issuer Analytics
            </button>
          </div>

          {viewMode === 'member' && (
            <button
              className="header__simulate-btn"
              onClick={onSimulate}
              aria-label="Simulate a live transaction"
            >
              <Zap size={14} />
              Simulate Transaction
            </button>
          )}

          <button
            className="header__cmd-hint"
            onClick={onCommandPalette}
            aria-label="Open command palette"
          >
            <Search size={13} />
            <span>Search benefits…</span>
            <kbd>⌘K</kbd>
          </button>
        </nav>
      </div>
    </header>
  );
}
