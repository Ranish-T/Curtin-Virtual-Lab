import React, { useState } from 'react';
import { LabLaunchProvider, useLabLaunch } from './app/LabLaunchContext';
import { LabHeader } from './components/header/LabHeader';
import { ExperimentIntroView } from './experiment/intro/ExperimentIntroView';
import { SimulationWorkspace } from './simulator/SimulationWorkspace';
import { ResultsView } from './experiment/results/ResultsView';
import { StaffExperimentEditor } from './staff/StaffExperimentEditor';
import { HelpModal } from './components/common/HelpModal';

const LabViewCoordinator: React.FC = () => {
  const { viewMode } = useLabLaunch();
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-900 font-sans text-slate-100">
      {/* Compact Lab Header with Launch Indicator & View Controls */}
      <LabHeader onOpenHelp={() => setIsHelpOpen(true)} />

      {/* Main View Area (Intro vs Simulator vs Results vs Staff Editor) */}
      <div className="flex-1 flex overflow-hidden relative">
        {viewMode === 'intro' && <ExperimentIntroView />}
        {viewMode === 'simulator' && <SimulationWorkspace />}
        {viewMode === 'results' && <ResultsView />}
        {viewMode === 'staff_editor' && <StaffExperimentEditor />}
      </div>

      {/* Help Modal */}
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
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
