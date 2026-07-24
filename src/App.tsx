import { useState, useEffect, useCallback } from 'react';
import type { ViewMode, Benefit, SyntheticTransaction } from './types';
import { MOCK_BENEFITS, SYNTHETIC_SIMULATION_TRANSACTIONS, MOCK_ISSUER_CATEGORY_SUMMARY, MOCK_ISSUER_CARD_SUMMARY } from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { MemberDashboard } from './components/MemberDashboard';
import { IssuerView } from './components/IssuerView';
import { RiskProfileView } from './components/RiskProfileView';
import { SmartLayersView } from './components/SmartLayersView';
import { ValueTrackerView } from './components/ValueTrackerView';
import { MarginRulesView } from './components/MarginRulesView';
import { RuleEngineView } from './components/RuleEngineView';
import { SimulateTransactionPanel } from './components/SimulateTransactionPanel';
import { CommandPalette } from './components/CommandPalette';
import { Toast } from './components/Toast';

interface ToastState {
  id: number;
  message: string;
  type: 'success' | 'info';
}

let toastCounter = 0;

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('member');
  const [benefits, setBenefits] = useState<Benefit[]>(MOCK_BENEFITS);
  const [showSimulate, setShowSimulate] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [toasts, setToasts] = useState<ToastState[]>([]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(v => !v);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        setShowSimulate(v => !v);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  const pushToast = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    const id = ++toastCounter;
    setToasts(t => [...t, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const handleResolveNudge = useCallback((benefitId: string, resolutionMessage: string) => {
    setBenefits(prev => prev.map(b => {
      if (b.id !== benefitId) return b;
      return {
        ...b,
        nudge: b.nudge ? { ...b.nudge, status: 'resolved', resolutionMessage } : b.nudge,
      };
    }));
    pushToast(`Benefit marked as claimed`, 'success');
  }, [pushToast]);

  const handleSimulate = useCallback((tx: SyntheticTransaction) => {
    setShowSimulate(false);
    // Add simulated benefit to the list as a new transient entry
    const newBenefit: Benefit = {
      id: `sim-${tx.id}`,
      name: `[SIM] ${tx.eligibleBenefitName}`,
      category: tx.category as Benefit['category'],
      cardProduct: tx.cardUsed,
      allocatedValue: tx.amount,
      usedValue: 0,
      unclaimedValue: tx.amount,
      currency: 'USD',
      daysToExpiry: 14,
      expiryDate: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
      classification: tx.simulatedClassification,
      ruleFired: `[SIMULATED] ${tx.simulatedNudgeTitle}`,
      hasActivity: true,
      confidenceScore: 0.85,
      historicalUnclaimedPeriods: 0,
      traceChain: {
        benefitId: `sim-${tx.id}`,
        benefitName: tx.eligibleBenefitName,
        totalComputedLoss: tx.amount,
        generatedAt: new Date().toISOString(),
        steps: [
          {
            id: `sim-step-1`,
            stepNumber: 1,
            type: 'transaction',
            title: 'Simulated Transaction',
            timestamp: tx.date + ' (simulated)',
            details: `${tx.merchantName} — $${tx.amount.toFixed(2)} via ${tx.paymentChannel}`,
          },
        ],
      },
      nudge: {
        id: `sim-nudge-${tx.id}`,
        benefitId: `sim-${tx.id}`,
        title: tx.simulatedNudgeTitle,
        actionText: tx.simulatedNudgeAction,
        deadlineText: tx.simulatedNudgeDeadline,
        daysRemaining: 14,
        status: 'active',
      },
    };
    setBenefits(prev => [newBenefit, ...prev]);
    pushToast(`Simulation complete — ${tx.simulatedClassification} detected`, 'info');
    setViewMode('member');
  }, [pushToast]);

  const unclaimedCount = benefits.filter(b => b.unclaimedValue > 0).length;

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <Sidebar
        viewMode={viewMode}
        onViewChange={setViewMode}
        unclaimedCount={unclaimedCount}
      />

      {/* Main content */}
      <div className="main-content">
        {/* Topbar */}
        <Topbar
          viewMode={viewMode}
          onViewChange={setViewMode}
          onSimulate={() => setShowSimulate(true)}
          onCommandPalette={() => setShowCommandPalette(true)}
        />

        {/* Page views */}
        {viewMode === 'member' && (
          <MemberDashboard
            benefits={benefits}
            onResolveNudge={handleResolveNudge}
          />
        )}
        {viewMode === 'issuer' && (
          <IssuerView
            categorySummary={MOCK_ISSUER_CATEGORY_SUMMARY}
            cardSummary={MOCK_ISSUER_CARD_SUMMARY}
          />
        )}
        {viewMode === 'risk-profile' && (
          <RiskProfileView benefits={benefits} />
        )}
        {viewMode === 'smart-layers' && (
          <SmartLayersView benefits={benefits} />
        )}
        {viewMode === 'value-tracker' && (
          <ValueTrackerView benefits={benefits} />
        )}
        {viewMode === 'margin-rules' && (
          <MarginRulesView benefits={benefits} />
        )}
        {viewMode === 'rule-engine' && (
          <RuleEngineView
            categorySummary={MOCK_ISSUER_CATEGORY_SUMMARY}
            cardSummary={MOCK_ISSUER_CARD_SUMMARY}
          />
        )}

        {/* Status bar */}
        <div className="status-bar">
          <span className="status-bar__dot" />
          <span>PERKFOLIO v1.0</span>
          <div className="status-bar__sep" />
          <span>Phase 1 — Member Portfolio Engine</span>
          <div className="status-bar__sep" />
          <span style={{ marginLeft: 'auto' }}>
            {benefits.length} benefits loaded &bull; {unclaimedCount} pending
          </span>
          <div className="status-bar__sep" />
          <span>⌘K search &nbsp; ⌘S simulate</span>
        </div>
      </div>

      {/* Overlays */}
      {showSimulate && (
        <SimulateTransactionPanel
          scenarios={SYNTHETIC_SIMULATION_TRANSACTIONS}
          onSimulate={handleSimulate}
          onClose={() => setShowSimulate(false)}
        />
      )}

      {showCommandPalette && (
        <CommandPalette
          benefits={benefits}
          onClose={() => setShowCommandPalette(false)}
          onViewChange={setViewMode}
          onSimulate={() => { setShowSimulate(true); setShowCommandPalette(false); }}
        />
      )}

      {/* Toasts */}
      <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 400, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onDismiss={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </div>
  );
}
