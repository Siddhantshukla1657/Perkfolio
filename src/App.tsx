import { useState, useEffect, useCallback } from 'react';
import type { ViewMode, Benefit, SyntheticTransaction } from './types';
import { MOCK_BENEFITS, SYNTHETIC_SIMULATION_TRANSACTIONS, MOCK_ISSUER_CATEGORY_SUMMARY, MOCK_ISSUER_CARD_SUMMARY } from './data/mockData';
import { classifySimulatedTransaction } from './utils/classifier';
import { Header } from './components/Header';
import { HeatMap } from './components/HeatMap';
import { IssuerView } from './components/IssuerView';
import { SimulateTransactionPanel } from './components/SimulateTransactionPanel';
import { CommandPalette } from './components/CommandPalette';
import { Toast } from './components/Toast';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('member');
  const [benefits, setBenefits] = useState<Benefit[]>(MOCK_BENEFITS);
  const [showSimulate, setShowSimulate] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [flashingBenefitId, setFlashingBenefitId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Global keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Handle simulated transaction
  const handleSimulate = useCallback((tx: SyntheticTransaction) => {
    const { bucket, ruleFired } = classifySimulatedTransaction(tx);

    // Find the matching benefit and update it
    setBenefits(prev => prev.map(b => {
      if (b.id === tx.eligibleBenefitId) {
        return {
          ...b,
          classification: bucket,
          ruleFired,
          // Add a new nudge if Unaware or Near-miss
          nudge: (bucket === 'Unaware' || bucket === 'Near-miss') ? {
            id: `ndg-sim-${Date.now()}`,
            benefitId: b.id,
            title: tx.simulatedNudgeTitle,
            actionText: tx.simulatedNudgeAction,
            deadlineText: tx.simulatedNudgeDeadline,
            daysRemaining: b.daysToExpiry,
            status: 'active' as const,
          } : b.nudge,
        };
      }
      return b;
    }));

    // Flash the affected box
    setFlashingBenefitId(tx.eligibleBenefitId);
    setTimeout(() => setFlashingBenefitId(null), 600);

    // Toast
    setToast({
      message: `Transaction simulated → ${bucket} classification applied to ${tx.eligibleBenefitName}`,
      type: 'success',
    });
  }, []);

  // Handle nudge resolution
  const handleResolveNudge = useCallback((benefitId: string) => {
    setBenefits(prev => prev.map(b => {
      if (b.id === benefitId && b.nudge) {
        return {
          ...b,
          nudge: {
            ...b.nudge,
            status: 'resolved' as const,
            resolutionMessage: 'Claim initiated successfully',
          },
        };
      }
      return b;
    }));

    const benefit = benefits.find(b => b.id === benefitId);
    setToast({
      message: `Claim initiated for ${benefit?.name ?? 'benefit'} — pending review`,
      type: 'success',
    });
  }, [benefits]);

  // Handle selecting a benefit from command palette
  const handleSelectBenefit = useCallback((_benefitId: string) => {
    setViewMode('member');
    // The HeatMap component handles its own selection state
  }, []);

  return (
    <div className={viewMode === 'issuer' ? 'issuer-view' : ''}>
      {/* Background Ambient Glow Spheres for Vivid Glassmorphism */}
      <div className="ambient-glow" aria-hidden="true">
        <div className="ambient-blob ambient-blob--1" />
        <div className="ambient-blob ambient-blob--2" />
        <div className="ambient-blob ambient-blob--3" />
      </div>

      <Header
        viewMode={viewMode}
        onViewChange={setViewMode}
        onSimulate={() => setShowSimulate(true)}
        onCommandPalette={() => setShowCommandPalette(true)}
      />

      <main role="main" id="main-content">
        {viewMode === 'member' ? (
          <HeatMap
            benefits={benefits}
            onResolveNudge={handleResolveNudge}
            flashingBenefitId={flashingBenefitId}
          />
        ) : (
          <IssuerView
            categorySummary={MOCK_ISSUER_CATEGORY_SUMMARY}
            cardSummary={MOCK_ISSUER_CARD_SUMMARY}
          />
        )}
      </main>

      {/* Simulate Transaction Modal */}
      {showSimulate && (
        <SimulateTransactionPanel
          scenarios={SYNTHETIC_SIMULATION_TRANSACTIONS}
          onSimulate={handleSimulate}
          onClose={() => setShowSimulate(false)}
        />
      )}

      {/* Command Palette */}
      {showCommandPalette && (
        <CommandPalette
          benefits={benefits}
          onSelectBenefit={handleSelectBenefit}
          onSwitchView={setViewMode}
          onClose={() => setShowCommandPalette(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
