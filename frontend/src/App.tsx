import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar, PageId } from './components/Navbar';
import { SafetyAlertBanner } from './components/SafetyAlertBanner';
import { Footer } from './components/Footer';

// Pages
import { WelcomeAuthPage } from './pages/WelcomeAuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { PickupRequestPage } from './pages/PickupRequestPage';
import { HazardDetectionPage } from './pages/HazardDetectionPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { SchedulePage } from './pages/SchedulePage';
import { InsightsPage } from './pages/InsightsPage';
import { SegregationGuidePage } from './pages/SegregationGuidePage';
import { SettingsPage } from './pages/SettingsPage';
import { IvrSimulatorPage } from './pages/IvrSimulatorPage';

import { WasteCategory, WasteRequest } from './types/waste';
import { WorkerApp } from './worker/WorkerApp';

export type PortalMode = 'disposer' | 'worker';

interface ThumAiAppProps {
  onSwitchToWorker?: () => void;
}

const ThumAiApp: React.FC<ThumAiAppProps> = ({ onSwitchToWorker }) => {
  const { isAuthenticated } = useAuth();
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');

  // Pre-fill parameters when transferred from AI hazard scanner
  const [prefillCategory, setPrefillCategory] = useState<WasteCategory | undefined>(undefined);
  const [prefillDescription, setPrefillDescription] = useState<string | undefined>(undefined);
  const [prefillHazardFlag, setPrefillHazardFlag] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<WasteRequest | null>(null);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToPickup = (category: WasteCategory, notes: string, hazardFlag: boolean) => {
    setPrefillCategory(category);
    setPrefillDescription(notes);
    setPrefillHazardFlag(hazardFlag);
    setCurrentPage('pickup');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRequest = (req: WasteRequest) => {
    setSelectedRequest(req);
    setCurrentPage('reports');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf8] text-[#1c261e] antialiased selection:bg-emerald-200 selection:text-emerald-950">
      {/* Top AI Safety & Biomedical Alert Bar */}
      <SafetyAlertBanner />

      {/* Main Navigation */}
      <Navbar 
        currentPage={currentPage} 
        onNavigate={handleNavigate} 
        onSwitchToWorker={onSwitchToWorker}
      />

      {/* Dynamic Page Router */}
      <main className="flex-1 pb-12">
        {currentPage === 'welcome' && (
          <WelcomeAuthPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'dashboard' && (
          <DashboardPage
            onNavigate={handleNavigate}
            onSelectRequest={handleSelectRequest}
          />
        )}

        {currentPage === 'pickup' && (
          <PickupRequestPage
            onNavigate={handleNavigate}
            prefillCategory={prefillCategory}
            prefillDescription={prefillDescription}
            prefillHazardFlag={prefillHazardFlag}
          />
        )}

        {currentPage === 'hazard' && (
          <HazardDetectionPage
            onNavigate={handleNavigate}
            onProceedToPickup={handleProceedToPickup}
          />
        )}

        {currentPage === 'reports' && (
          <MyReportsPage
            onNavigate={handleNavigate}
            selectedRequest={selectedRequest}
          />
        )}

        {currentPage === 'schedule' && (
          <SchedulePage onNavigate={handleNavigate} />
        )}

        {currentPage === 'insights' && (
          <InsightsPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'guide' && (
          <SegregationGuidePage onNavigate={handleNavigate} />
        )}

        {currentPage === 'settings' && (
          <SettingsPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'ivr' && (
          <IvrSimulatorPage onNavigate={handleNavigate} />
        )}
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default function App() {
  const [portal, setPortal] = useState<PortalMode>(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('portal') === 'worker') return 'worker';
      const stored = (localStorage.getItem('thumai_portal_mode') || localStorage.getItem('thuimai_portal_mode') || localStorage.getItem('wastesafe_portal_mode')) as PortalMode | null;
      if (stored === 'worker' || stored === 'disposer') return stored;
      return 'disposer';
    } catch {
      return 'disposer';
    }
  });

  const handleSwitchPortal = (newPortal: PortalMode) => {
    setPortal(newPortal);
    try {
      localStorage.setItem('thumai_portal_mode', newPortal);
      const url = new URL(window.location.href);
      url.searchParams.set('portal', newPortal);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // browser env safeguard
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AuthProvider>
      {portal === 'worker' ? (
        <WorkerApp onSwitchToDisposer={() => handleSwitchPortal('disposer')} />
      ) : (
        <ThumAiApp onSwitchToWorker={() => handleSwitchPortal('worker')} />
      )}
    </AuthProvider>
  );
}
