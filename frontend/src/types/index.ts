// Common Data Types for Curtin Virtual Laboratory

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface ExperimentMetadata {
  id: string;
  number: number;
  title: string;
  unitCode: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  objectives: string[];
  theorySummary: string;
  requiredComponents: string[];
  starterCode: string;
  solutionHex?: string;
}

export interface CircuitPin {
  id: string;
  label: string;
  type: 'digital' | 'analog' | 'power' | 'ground' | 'i2c' | 'uart';
  x: number;
  y: number;
}

export interface PlacedComponent {
  instanceId: string;
  componentType: string;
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
  mcuTemperature?: number;
}
