import type { ViewMode } from '../types';
import { Zap, Search, BarChart3, LayoutDashboard } from 'lucide-react';

interface TopbarProps {
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
  onSimulate: () => void;
  onCommandPalette: () => void;
}

export function Topbar({ viewMode, onViewChange, onSimulate, onCommandPalette }: TopbarProps) {
  const tabs = [
    { icon: LayoutDashboard, label: 'Portfolio', view: 'member' as ViewMode },
    { icon: BarChart3, label: 'Analytics', view: 'issuer' as ViewMode },
  ];

  return (
    <header className="topbar">
      {/* View tabs */}
      <div className="topbar__tabs">
        {tabs.map(({ icon: Icon, label, view }) => (
          <button
            key={view}
            className={`topbar__tab ${viewMode === view ? 'topbar__tab--active' : ''}`}
            onClick={() => onViewChange(view)}
          >
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {/* Search trigger */}
      <button className="topbar__search" onClick={onCommandPalette}>
        <Search size={12} />
        <span>Search benefits...</span>
        <kbd>⌘K</kbd>
      </button>

      {/* Right actions */}
      <div className="topbar__right">
        <div className="topbar__status-pill">
          <span className="topbar__status-dot" />
          LIVE
        </div>
        <button className="topbar__btn" onClick={onSimulate}>
          <Zap size={12} />
          Simulate
        </button>
        <button className="topbar__btn" onClick={onCommandPalette}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>
          </svg>
          Console
        </button>
      </div>
    </header>
  );
}
