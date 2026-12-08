import React, { useState } from 'react';
import { LabLaunchProvider, useLabLaunch } from './app/LabLaunchContext';
import { LabHeader } from './components/header/LabHeader';
import { ExperimentIntroView } from './experiment/intro/ExperimentIntroView';
import { SimulationWorkspace } from './simulator/SimulationWorkspace';
import { StaffPortalView } from './staff/StaffPortalView';
import { HelpModal } from './components/common/HelpModal';
import { LoginModal } from './components/auth/LoginModal';

const LabViewCoordinator: React.FC = () => {
  const { viewMode, setViewMode } = useLabLaunch();
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-900 font-sans text-slate-100">
      <LabHeader
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenLogin={() => setIsLoginOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {viewMode === 'intro' && <ExperimentIntroView />}
        {viewMode === 'simulator' && <SimulationWorkspace />}
        {(viewMode === 'staff_dashboard' || viewMode === 'staff_form') && <StaffPortalView />}
      </div>

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSuccess={(role) => {
          if (role === 'staff') {
            setViewMode('staff_dashboard');
          }
        }}
      />
    </div>
  );
};

export default function App() {
  return (
    <LabLaunchProvider>
      <LabViewCoordinator />
    </LabLaunchProvider>
  );
}
