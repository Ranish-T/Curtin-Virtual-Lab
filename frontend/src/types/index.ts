// Data Types for Curtin Canvas-Integrated Virtual Laboratory
// ICTE5005 – Industrial Automation and Robotics

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type LaunchMode = 'standalone_demo' | 'canvas_lti';

export type LabViewMode = 'intro' | 'simulator' | 'results';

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
  documentationUrl?: string;
}

export interface ExperimentStep {
  id: string;
  number: number;
  title: string;
  description: string;
  pinConnections?: Array<{ from: string; to: string; wireColor: string }>;
  highlightComponentId?: string;
  highlightPinIds?: string[];
  warningNote?: string;
}

export interface ExperimentRubricItem {
  id: string;
  description: string;
  maxPoints: number;
  checkType: 'wiring' | 'compilation' | 'telemetry' | 'interaction';
}

export interface ExperimentMetadata {
  id: string;
  number: number;
  title: string;
  unitCode: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  overview: string;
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
  starterCode: string;
  solutionHex?: string;
  expectedOutput: {
    description: string;
    sampleSerialLog: string[];
    telemetryExpectedRange?: { min: number; max: number; unit: string };
  };
  rubric: ExperimentRubricItem[];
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

export interface CircuitPin {
  id: string;
  componentId: string;
  label: string;
  type: 'digital' | 'analog' | 'power' | 'ground' | 'pwm' | 'i2c' | 'uart';
  x: number;
  y: number;
}

export interface PlacedComponent {
  instanceId: string;
  componentId: string;
  name: string;
  x: number;
  y: number;
  rotation: number; // 0, 90, 180, 270
  properties?: Record<string, any>;
}

export interface VirtualWire {
  id: string;
  fromPinId: string;
  toPinId: string;
  color: string;
}

export interface NetlistNode {
  netId: string;
  pins: string[];
  voltage: number;
  isVCC: boolean;
  isGND: boolean;
}

export interface SimulationState {
  isRunning: boolean;
  isPaused: boolean;
  virtualTimeMs: number;
  cyclesExecuted: number;
  baudRate: number;
}
