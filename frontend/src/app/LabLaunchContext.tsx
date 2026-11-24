import React, { createContext, useContext, useState } from 'react';
import { CanvasLaunchContext, LabViewMode, ExperimentMetadata } from '../types';
import { EXPERIMENTS_CATALOG } from '../experiment/catalog';

interface LabContextValue {
  activeExperiment: ExperimentMetadata;
  setActiveExperimentId: (id: string) => void;
  launchContext: CanvasLaunchContext;
  setLaunchContext: React.Dispatch<React.SetStateAction<CanvasLaunchContext>>;
  viewMode: LabViewMode;
  setViewMode: (mode: LabViewMode) => void;
  completedStepIds: string[];
  markStepComplete: (stepId: string) => void;
  resetStepProgress: () => void;
  isAutosaved: boolean;
  triggerAutosave: () => void;
  // Demo helpers
  switchLaunchPreset: (preset: 'demo_ungraded' | 'demo_graded' | 'canvas_lti_simulated') => void;
}

const DEFAULT_LAUNCH_CONTEXT: CanvasLaunchContext = {
  mode: 'standalone_demo',
  opaqueUserId: 'demo-student-042',
  courseContext: {
    id: 'ctx-icte5005-2026-s1',
    label: 'ICTE5005',
    title: 'Industrial Automation and Robotics',
  },
  resourceLink: {
    id: 'link-exp-02-assignment',
    title: 'Practical Lab 02: Ultrasonic Obstacle Detection',
  },
  experimentId: 'exp-02',
  isGraded: false,
};

const LabContext = createContext<LabContextValue | null>(null);

export const LabLaunchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialExpId = initialParams?.get('exp') || 'exp-02';
  const initialView = (initialParams?.get('view') as LabViewMode) || 'intro';

  const [launchContext, setLaunchContext] = useState<CanvasLaunchContext>({
    ...DEFAULT_LAUNCH_CONTEXT,
    experimentId: initialExpId,
  });
  const [viewMode, setViewMode] = useState<LabViewMode>(initialView);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>(['step-2-1']);
  const [isAutosaved, setIsAutosaved] = useState<boolean>(true);

  // Active experiment resolved safely against catalog
  const activeExperiment =
    EXPERIMENTS_CATALOG.find((exp) => exp.id === launchContext.experimentId) || EXPERIMENTS_CATALOG[1];

  const setActiveExperimentId = (id: string) => {
    const target = EXPERIMENTS_CATALOG.find((e) => e.id === id);
    if (target) {
      setLaunchContext((prev) => ({
        ...prev,
        experimentId: id,
        resourceLink: {
          id: `link-${id}`,
          title: `Practical: ${target.title}`,
        },
      }));
      setCompletedStepIds([]);
      setViewMode('intro');
      triggerAutosave();
    }
  };

  const markStepComplete = (stepId: string) => {
    setCompletedStepIds((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
    triggerAutosave();
  };

  const resetStepProgress = () => {
    setCompletedStepIds([]);
    triggerAutosave();
  };

  const triggerAutosave = () => {
    setIsAutosaved(false);
    setTimeout(() => {
      setIsAutosaved(true);
    }, 600);
  };

  const switchLaunchPreset = (preset: 'demo_ungraded' | 'demo_graded' | 'canvas_lti_simulated') => {
    if (preset === 'demo_ungraded') {
      setLaunchContext({
        mode: 'standalone_demo',
        opaqueUserId: 'demo-student-042',
        courseContext: {
          id: 'ctx-icte5005',
          label: 'ICTE5005',
          title: 'Industrial Automation and Robotics',
        },
        resourceLink: {
          id: 'link-exp-02-practice',
          title: 'Lab 02 Practice Exercise',
        },
        experimentId: activeExperiment.id,
        isGraded: false,
      });
    } else if (preset === 'demo_graded') {
      setLaunchContext({
        mode: 'standalone_demo',
        opaqueUserId: 'demo-student-042',
        courseContext: {
          id: 'ctx-icte5005',
          label: 'ICTE5005',
          title: 'Industrial Automation and Robotics',
        },
        resourceLink: {
          id: 'link-exp-02-graded',
          title: 'Lab 02 Formal Practical Assignment',
        },
        experimentId: activeExperiment.id,
        isGraded: true,
        assignmentId: 'assign-78401',
        lineItemId: 'lineitem-ags-9912',
        maxScore: 20,
      });
    } else {
      // Simulated verified Canvas LTI launch
      setLaunchContext({
        mode: 'canvas_lti',
        opaqueUserId: 'opaque-canvas-sub-883a9f02',
        courseContext: {
          id: 'curtin-canvas-course-39821',
          label: 'ICTE5005',
          title: 'Industrial Automation and Robotics',
        },
        resourceLink: {
          id: 'lti-resourcelink-4401',
          title: 'Lab 02: HC-SR04 Sensor Cell',
        },
        experimentId: activeExperiment.id,
        isGraded: true,
        assignmentId: 'canvas-assign-5590',
        lineItemId: 'https://canvas.curtin.edu.au/api/lti/courses/39821/line_items/842',
        maxScore: 20,
      });
    }
  };

  return (
    <LabContext.Provider
      value={{
        activeExperiment,
        setActiveExperimentId,
        launchContext,
        setLaunchContext,
        viewMode,
        setViewMode,
        completedStepIds,
        markStepComplete,
        resetStepProgress,
        isAutosaved,
        triggerAutosave,
        switchLaunchPreset,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export const useLabLaunch = (): LabContextValue => {
  const ctx = useContext(LabContext);
  if (!ctx) {
    throw new Error('useLabLaunch must be used within a LabLaunchProvider');
  }
  return ctx;
};
