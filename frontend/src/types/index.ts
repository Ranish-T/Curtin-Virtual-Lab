// Data Types for Curtin Dynamic Provider-Integrated Virtual Laboratory
// ICTE5005 – Industrial Automation and Robotics

export type LaunchMode = 'standalone_demo' | 'canvas_lti';

export type LabViewMode = 'intro' | 'simulator' | 'staff_dashboard' | 'staff_form';

export type SimulationWorkspaceTab = 'reference' | 'practice';

export type UserRole = 'student' | 'staff';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
}

export interface SlidePreview {
  slideNumber: number;
  title: string;
  lines: string[];
}

export interface LearningMaterial {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  downloadUrl: string;
  previewSupported: boolean;
  slides: SlidePreview[];
}

export interface ReferenceProject {
  providerId: string;
  publicUrl: string;
  projectId: string;
  embedUrl: string;
  title: string;
}

export interface ExperimentMetadata {
  id: string;
  title: string;
  overview: string;
  courseCode: string;
  status: 'draft' | 'published';
  referenceProject: ReferenceProject;
  learningMaterial: LearningMaterial | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudentPracticeProject {
  studentId: string;
  experimentId: string;
  providerId: string;
  projectUrl: string;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CanvasLaunchContext {
  mode: LaunchMode;
  opaqueUserId: string;
  courseContext: {
    id: string;
    label: string;
    title: string;
  };
  resourceLink: {
    id: string;
    title: string;
  };
}
