import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AuthUser,
  CanvasLaunchContext,
  LabViewMode,
  SimulationWorkspaceTab,
  ExperimentMetadata,
  StudentPracticeProject,
} from '../types';
import { apiClient } from '../services/api';
import { providerRegistry } from '../providers/provider-registry';

interface LabContextValue {
  experiments: ExperimentMetadata[];
  activeExperiment: ExperimentMetadata | null;
  setActiveExperimentId: (id: string) => void;
  previewExperiment: (exp: ExperimentMetadata) => void;
  isLoadingExperiments: boolean;
  experimentsError: string | null;
  refreshExperiments: () => Promise<void>;

  // Auth & Role
  currentUser: AuthUser | null;
  isLoadingAuth: boolean;
  login: (username: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;

  // Launch & View Navigation
  launchContext: CanvasLaunchContext;
  viewMode: LabViewMode;
  setViewMode: (mode: LabViewMode) => void;
  workspaceTab: SimulationWorkspaceTab;
  setWorkspaceTab: (tab: SimulationWorkspaceTab) => void;
  editingExperiment: ExperimentMetadata | null;
  setEditingExperiment: (exp: ExperimentMetadata | null) => void;

  // Student Practice Project Management (persisted in SQLite)
  activeStudentProject: StudentPracticeProject | null;
  setStudentProjectUrl: (url: string) => Promise<{ success: boolean; error?: string }>;
  clearStudentProject: () => Promise<void>;

  isAutosaved: boolean;
}

const DEFAULT_LAUNCH_CONTEXT: CanvasLaunchContext = {
  mode: 'standalone_demo',
  opaqueUserId: 'student-demo-042',
  courseContext: {
    id: 'ctx-icte5005-2026-s1',
    label: 'ICTE5005',
    title: 'Industrial Automation and Robotics',
  },
  resourceLink: {
    id: 'link-icte5005-lab',
    title: 'ICTE5005 Virtual Laboratory',
  },
};

const LabContext = createContext<LabContextValue | null>(null);

export const LabLaunchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const initialExpId = initialParams?.get('exp') || null;
  const paramView = initialParams?.get('view') as LabViewMode | null;

  const initialView: LabViewMode =
    initialPath.startsWith('/staff')
      ? 'staff_dashboard'
      : paramView === 'simulator' || paramView === 'staff_dashboard' || paramView === 'staff_form'
      ? paramView
      : 'intro';

  const [experiments, setExperiments] = useState<ExperimentMetadata[]>([]);
  const [selectedExpId, setSelectedExpId] = useState<string | null>(initialExpId);
  const [previewOverrideExp, setPreviewOverrideExp] = useState<ExperimentMetadata | null>(null);
  const [isLoadingExperiments, setIsLoadingExperiments] = useState<boolean>(true);
  const [experimentsError, setExperimentsError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState<boolean>(true);

  const [viewMode, setViewMode] = useState<LabViewMode>(initialView);
  const [workspaceTab, setWorkspaceTab] = useState<SimulationWorkspaceTab>('reference');
  const [editingExperiment, setEditingExperiment] = useState<ExperimentMetadata | null>(null);
  const [studentProjectsMap, setStudentProjectsMap] = useState<Record<string, StudentPracticeProject>>({});
  const [isAutosaved, setIsAutosaved] = useState<boolean>(true);

  const triggerAutosave = useCallback(() => {
    setIsAutosaved(false);
    setTimeout(() => setIsAutosaved(true), 450);
  }, []);

  const refreshExperiments = useCallback(async () => {
    setIsLoadingExperiments(true);
    setExperimentsError(null);
    try {
      const list = await apiClient.getPublishedExperiments();
      setExperiments(list);
      setSelectedExpId((prevId) => {
        if (prevId && list.some((e) => e.id === prevId)) return prevId;
        return list.length > 0 ? list[0].id : null;
      });
    } catch (err: any) {
      setExperimentsError(err?.message || 'Unable to load experiments from server.');
    } finally {
      setIsLoadingExperiments(false);
    }
  }, []);

  const refreshStudentProjects = useCallback(async () => {
    try {
      const projects = await apiClient.getStudentProjects();
      const map: Record<string, StudentPracticeProject> = {};
      for (const p of projects) {
        map[p.experimentId] = p;
      }
      setStudentProjectsMap(map);
    } catch {
      // Ignore if offline
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const authRes = await apiClient.getCurrentUser();
        setCurrentUser(authRes.authenticated ? authRes.user : null);
      } catch {
        // Auth is optional for student access; do not block the app if the check fails.
        setCurrentUser(null);
      } finally {
        setIsLoadingAuth(false);
      }

      try {
        await refreshExperiments();
      } catch {
        // refreshExperiments handles its own error state.
      }

      try {
        await refreshStudentProjects();
      } catch {
        // Student projects are non-critical for initial load.
      }
    };
    void init();
  }, [refreshExperiments, refreshStudentProjects]);

  // Keep published student catalogues fresh after staff publish changes.
  useEffect(() => {
    const refreshWhenVisible = () => { if (document.visibilityState === 'visible') void refreshExperiments(); };
    const timer = window.setInterval(refreshWhenVisible, 30000);
    window.addEventListener('focus', refreshWhenVisible);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refreshWhenVisible); };
  }, [refreshExperiments]);

  const activeExperiment =
    previewOverrideExp && (viewMode === 'intro' || viewMode === 'simulator')
      ? previewOverrideExp
      : experiments.find((e) => e.id === selectedExpId) || experiments[0] || null;

  const activeStudentProject = activeExperiment ? studentProjectsMap[activeExperiment.id] || null : null;

  const setActiveExperimentId = useCallback((id: string) => {
    setPreviewOverrideExp(null);
    setSelectedExpId(id);
    setWorkspaceTab('reference');
    setViewMode('intro');
    triggerAutosave();
  }, [triggerAutosave]);

  const previewExperiment = useCallback((exp: ExperimentMetadata) => {
    setPreviewOverrideExp(exp);
    setSelectedExpId(exp.id);
    setWorkspaceTab('reference');
    setViewMode('intro');
  }, []);

  const login = async (username: string, password: string): Promise<AuthUser> => {
    const res = await apiClient.login(username, password);
    setCurrentUser(res.user);
    await refreshStudentProjects();
    return res.user;
  };

  const logout = async (): Promise<void> => {
    await apiClient.logout();
    setCurrentUser(null);
    setPreviewOverrideExp(null);
    if (viewMode === 'staff_dashboard' || viewMode === 'staff_form') {
      setViewMode('intro');
    }
    await refreshStudentProjects();
  };

  const setStudentProjectUrl = async (url: string): Promise<{ success: boolean; error?: string }> => {
    if (!activeExperiment) {
      return { success: false, error: 'No active experiment selected.' };
    }

    const adapter = providerRegistry.get(activeExperiment.referenceProject.providerId);
    if (adapter) {
      const validation = adapter.validatePublicProjectUrl(url);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }
    }

    try {
      const saved = await apiClient.saveStudentProject(activeExperiment.id, url);
      setStudentProjectsMap((prev) => ({
        ...prev,
        [activeExperiment.id]: saved,
      }));
      setWorkspaceTab('practice');
      triggerAutosave();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to save student project URL.' };
    }
  };

  const clearStudentProject = async (): Promise<void> => {
    if (!activeExperiment) return;
    await apiClient.deleteStudentProject(activeExperiment.id);
    setStudentProjectsMap((prev) => {
      const copy = { ...prev };
      delete copy[activeExperiment.id];
      return copy;
    });
    setWorkspaceTab('reference');
    triggerAutosave();
  };

  const launchContext: CanvasLaunchContext = {
    ...DEFAULT_LAUNCH_CONTEXT,
    opaqueUserId: currentUser?.id || DEFAULT_LAUNCH_CONTEXT.opaqueUserId,
  };

  return (
    <LabContext.Provider
      value={{
        experiments,
        activeExperiment,
        setActiveExperimentId,
        previewExperiment,
        isLoadingExperiments,
        experimentsError,
        refreshExperiments,
        currentUser,
        isLoadingAuth,
        login,
        logout,
        launchContext,
        viewMode,
        setViewMode,
        workspaceTab,
        setWorkspaceTab,
        editingExperiment,
        setEditingExperiment,
        activeStudentProject,
        setStudentProjectUrl,
        clearStudentProject,
        isAutosaved,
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
