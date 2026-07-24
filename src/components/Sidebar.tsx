import type { ViewMode } from '../types';
import { LayoutDashboard, BarChart3, Terminal, Search, Settings, ShieldCheck, Layers, TrendingUp, SlidersHorizontal } from 'lucide-react';

interface SidebarProps {
  viewMode: ViewMode;
  onViewChange: (mode: ViewMode) => void;
  unclaimedCount: number;
}

const NAV_ITEMS_MEMBER = [
  { icon: LayoutDashboard, label: 'Portfolio', view: 'member' as ViewMode },
  { icon: ShieldCheck, label: 'Risk Profile', view: 'risk-profile' as ViewMode },
  { icon: Layers, label: 'Smart Layers', view: 'smart-layers' as ViewMode },
  { icon: TrendingUp, label: 'Value Tracker', view: 'value-tracker' as ViewMode },
  { icon: SlidersHorizontal, label: 'Margin Rules', view: 'margin-rules' as ViewMode },
];

const NAV_ITEMS_ISSUER = [
  { icon: BarChart3, label: 'Analytics Terminal', view: 'issuer' as ViewMode },
  { icon: Terminal, label: 'Rule Engine', view: 'rule-engine' as ViewMode },
];

export function Sidebar({ viewMode, onViewChange, unclaimedCount }: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
        </div>
        <span className="sidebar__logo-text">Perkfolio</span>
      </div>

      {/* Member section */}
      <div className="sidebar__section">
        <p className="sidebar__section-label">Member</p>
        <nav className="sidebar__nav">
          {NAV_ITEMS_MEMBER.map(({ icon: Icon, label, view }) => (
            <button
              key={view}
              className={`sidebar__nav-item ${viewMode === view ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => onViewChange(view)}
            >
              <Icon size={15} />
              <span>{label}</span>
              {view === 'member' && unclaimedCount > 0 && (
                <span className="sidebar__badge">{unclaimedCount}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Issuer section */}
      <div className="sidebar__section">
        <p className="sidebar__section-label">Issuer</p>
        <nav className="sidebar__nav">
          {NAV_ITEMS_ISSUER.map(({ icon: Icon, label, view }) => (
            <button
              key={view}
              className={`sidebar__nav-item ${viewMode === view ? 'sidebar__nav-item--active' : ''}`}
              onClick={() => onViewChange(view)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Footer */}
      <div className="sidebar__footer">
        <button className="sidebar__nav-item">
          <Settings size={15} />
          <span>Settings</span>
        </button>
        <button className="sidebar__nav-item">
          <Search size={15} />
          <span>Help</span>
        </button>
      </div>
    </aside>
  );
}
