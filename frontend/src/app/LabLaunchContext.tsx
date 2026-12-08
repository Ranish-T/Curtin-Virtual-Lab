import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  CanvasLaunchContext, 
  LabViewMode, 
  SimulationWorkspaceTab,
  ExperimentMetadata, 
  StudentPracticeProject,
  StudentSubmissionRecord
} from '../types';
import { EXPERIMENTS_CATALOG } from '../experiment/catalog';
import { providerRegistry } from '../providers/provider-registry';

interface LabContextValue {
  activeExperiment: ExperimentMetadata;
  setActiveExperimentId: (id: string) => void;
  launchContext: CanvasLaunchContext;
  setLaunchContext: React.Dispatch<React.SetStateAction<CanvasLaunchContext>>;
  viewMode: LabViewMode;
  setViewMode: (mode: LabViewMode) => void;
  workspaceTab: SimulationWorkspaceTab;
  setWorkspaceTab: (tab: SimulationWorkspaceTab) => void;
  
  // Student Project Management
  activeStudentProject: StudentPracticeProject | null;
  setStudentProjectUrl: (url: string) => { success: boolean; error?: string };
  clearStudentProject: () => void;

  // Submission Management
  activeSubmission: StudentSubmissionRecord | null;
  submitStudentEvidence: (reflection: string, screenshotName?: string) => void;

  // Step Progress
  completedStepIds: string[];
  markStepComplete: (stepId: string) => void;
  resetStepProgress: () => void;
  
  // State
  isAutosaved: boolean;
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
    id: 'link-exp-01-practice',
    title: 'Practical Lab 01: Digital I/O and PWM',
  },
  experimentId: 'exp-01',
  isGraded: false,
};

const LabContext = createContext<LabContextValue | null>(null);

export const LabLaunchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialExpId = initialParams?.get('exp') || 'exp-01';
  const initialView = (initialParams?.get('view') as LabViewMode) || 'intro';

  const [launchContext, setLaunchContext] = useState<CanvasLaunchContext>({
    ...DEFAULT_LAUNCH_CONTEXT,
    experimentId: initialExpId,
  });
  const [viewMode, setViewMode] = useState<LabViewMode>(initialView);
  const [workspaceTab, setWorkspaceTab] = useState<SimulationWorkspaceTab>('reference');
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);
  const [isAutosaved, setIsAutosaved] = useState<boolean>(true);

  // Student Projects Store: experimentId -> StudentPracticeProject
  const [studentProjects, setStudentProjects] = useState<Record<string, StudentPracticeProject>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('curtin_vlab_student_projects');
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return {};
  });

  // Student Submissions Store: experimentId -> StudentSubmissionRecord
  const [submissions, setSubmissions] = useState<Record<string, StudentSubmissionRecord>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('curtin_vlab_submissions');
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return {};
  });

  // Persist projects to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('curtin_vlab_student_projects', JSON.stringify(studentProjects));
    }
  }, [studentProjects]);

  // Persist submissions to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('curtin_vlab_submissions', JSON.stringify(submissions));
    }
  }, [submissions]);

  // Active experiment resolved safely against catalog
  const activeExperiment =
    EXPERIMENTS_CATALOG.find((exp) => exp.id === launchContext.experimentId) || EXPERIMENTS_CATALOG[0];

  const activeStudentProject = studentProjects[activeExperiment.id] || null;
  const activeSubmission = submissions[activeExperiment.id] || null;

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
      setWorkspaceTab('reference');
      setViewMode('intro');
      triggerAutosave();
    }
  };

  const setStudentProjectUrl = (url: string): { success: boolean; error?: string } => {
    const adapter = providerRegistry.get(activeExperiment.referenceProject.providerId);
    if (!adapter) {
      return { success: false, error: 'Unknown simulation provider.' };
    }

    const validation = adapter.validatePublicProjectUrl(url);
    if (!validation.isValid) {
      return { success: false, error: validation.error };
    }

    const projectId = adapter.extractProjectId(url) || undefined;
    const now = new Date().toISOString();

    const newProject: StudentPracticeProject = {
      studentId: launchContext.opaqueUserId,
      experimentId: activeExperiment.id,
      providerId: adapter.providerId,
      projectUrl: url.trim(),
      projectId,
      createdAt: activeStudentProject ? activeStudentProject.createdAt : now,
      updatedAt: now,
    };

    setStudentProjects((prev) => ({
      ...prev,
      [activeExperiment.id]: newProject,
    }));

    setWorkspaceTab('practice');
    triggerAutosave();
    return { success: true };
  };

  const clearStudentProject = () => {
    setStudentProjects((prev) => {
      const copy = { ...prev };
      delete copy[activeExperiment.id];
      return copy;
    });
    setWorkspaceTab('reference');
    triggerAutosave();
  };

  const submitStudentEvidence = (reflection: string, screenshotName?: string) => {
    if (!activeStudentProject) return;

    const submission: StudentSubmissionRecord = {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      studentId: launchContext.opaqueUserId,
      experimentId: activeExperiment.id,
      studentProjectUrl: activeStudentProject.projectUrl,
      circuitScreenshotName: screenshotName,
      studentReflection: reflection,
      submittedAt: new Date().toISOString(),
      reviewStatus: 'submitted',
      maxScore: activeExperiment.assessmentConfig.totalMarks,
    };

    setSubmissions((prev) => ({
      ...prev,
      [activeExperiment.id]: submission,
    }));

    triggerAutosave();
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
    }, 500);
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
          id: `link-${activeExperiment.id}-practice`,
          title: `${activeExperiment.title} (Practice)`,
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
          id: `link-${activeExperiment.id}-assignment`,
          title: `${activeExperiment.title} (Graded Assignment)`,
        },
        experimentId: activeExperiment.id,
        isGraded: true,
        assignmentId: 'assign-78401',
        lineItemId: 'lineitem-ags-9912',
        maxScore: activeExperiment.assessmentConfig.totalMarks,
      });
    } else {
      setLaunchContext({
        mode: 'canvas_lti',
        opaqueUserId: 'opaque-canvas-sub-883a9f02',
        courseContext: {
          id: 'curtin-canvas-course-39821',
          label: 'ICTE5005',
          title: 'Industrial Automation and Robotics',
        },
        resourceLink: {
          id: `lti-link-${activeExperiment.id}`,
          title: activeExperiment.title,
        },
        experimentId: activeExperiment.id,
        isGraded: true,
        assignmentId: 'canvas-assign-5590',
        lineItemId: 'https://canvas.curtin.edu.au/api/lti/courses/39821/line_items/842',
        maxScore: activeExperiment.assessmentConfig.totalMarks,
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
        workspaceTab,
        setWorkspaceTab,
        activeStudentProject,
        setStudentProjectUrl,
        clearStudentProject,
        activeSubmission,
        submitStudentEvidence,
        completedStepIds,
        markStepComplete,
        resetStepProgress,
        isAutosaved,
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
