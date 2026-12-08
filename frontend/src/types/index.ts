// Data Types for Curtin Dynamic Provider-Integrated Virtual Laboratory
// ICTE5005 – Industrial Automation and Robotics

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type LaunchMode = 'standalone_demo' | 'canvas_lti';

export type LabViewMode = 'intro' | 'simulator' | 'staff_editor' | 'results';

export type SimulationWorkspaceTab = 'reference' | 'practice';

export interface ComponentPinDefinition {
  id: string;
  name: string;
  type: 'power' | 'ground' | 'digital' | 'analog' | 'pwm' | 'i2c_sda' | 'i2c_scl' | 'uart_rx' | 'uart_tx';
  description: string;
}

export interface ComponentSpecification {
  id: string;
  name: string;
  category: 'microcontroller' | 'sensor' | 'actuator' | 'passive' | 'prototyping';
  description: string;
  operatingVoltage: string;
  currentDraw: string;
  pins: ComponentPinDefinition[];
}

export interface ExperimentStep {
  id: string;
  number: number;
  title: string;
  description: string;
  pinConnections?: Array<{ from: string; to: string; wireColor: string }>;
  warningNote?: string;
}

export interface ExperimentRubricItem {
  id: string;
  description: string;
  maxPoints: number;
  checkType: 'wiring' | 'firmware' | 'telemetry' | 'submission';
}

export interface ReferenceProject {
  providerId: string; // e.g. 'wokwi'
  publicUrl: string;  // e.g. 'https://wokwi.com/projects/328451800839488084'
  projectId: string;
  embedUrl: string;
  title: string;
  author: string;
  lastVerified: string;
  isEmbedVerified: boolean;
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

export interface StudentSubmissionRecord {
  id: string;
  studentId: string;
  experimentId: string;
  studentProjectUrl: string;
  circuitScreenshotName?: string;
  serialLogExcerpt?: string;
  studentReflection: string;
  submittedAt: string;
  reviewStatus: 'not_started' | 'draft' | 'submitted' | 'under_review' | 'reviewed';
  awardedScore?: number;
  maxScore: number;
  instructorFeedback?: string;
}

export interface ExperimentMetadata {
  id: string;
  number: number;
  title: string;
  unitCode: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  overview: string;
  status: 'draft' | 'published' | 'archived';
  learningObjectives: string[];
  theoryContent: {
    introduction: string;
    physicalPrinciples: string;
    formula?: {
      expression: string;
      description: string;
    };
    industrialApplications: string[];
  };
  requiredComponents: ComponentSpecification[];
  steps: ExperimentStep[];
  starterCode?: string;
  referenceProject: ReferenceProject;
  expectedOutput: {
    description: string;
    sampleSerialLog: string[];
  };
  rubric: ExperimentRubricItem[];
  assessmentConfig: {
    isGraded: boolean;
    totalMarks: number;
    submissionRequired: boolean;
  };
}

export interface CanvasLaunchContext {
  mode: LaunchMode;
  opaqueUserId: string;
  courseContext: {
    id: string;
    label: string; // e.g. "ICTE5005"
    title: string; // e.g. "Industrial Automation and Robotics"
  };
  resourceLink: {
    id: string;
    title: string;
  };
  experimentId: string;
  isGraded: boolean;
  assignmentId?: string;
  lineItemId?: string;
  maxScore?: number;
}
