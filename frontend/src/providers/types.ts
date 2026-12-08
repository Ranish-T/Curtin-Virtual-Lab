// Simulation Provider Adapter Architecture
// Defines provider-independent interfaces and capability flags

export interface ProviderCapabilities {
  supportsPublicProjects: boolean;
  supportsIframeEmbedding: boolean;
  supportsSimulation: boolean;
  supportsCodeViewing: boolean;
  supportsCodeEditing: boolean;
  supportsProjectCopying: boolean;
  supportsRemixing: boolean;
  supportsStudentShareLinks: boolean;
  supportsDocumentedPostMessage: boolean;
  supportsOfficialApi: boolean;
}

export interface EmbedOptions {
  view?: 'split' | 'circuit' | 'code';
  theme?: 'dark' | 'light' | 'auto';
  autoRun?: boolean;
}

export interface CopyWorkflowInstruction {
  providerName: string;
  steps: string[];
  copyActionUrlTemplate?: (projectId: string) => string;
  notes: string;
}

export interface SimulationProviderAdapter {
  providerId: string;
  providerName: string;
  description: string;
  supportedDomains: string[];
  capabilities: ProviderCapabilities;
  
  validatePublicProjectUrl(url: string): { isValid: boolean; error?: string };
  extractProjectId(url: string): string | null;
  resolveEmbedUrl(publicUrl: string, options?: EmbedOptions): string | null;
  getCopyWorkflow(projectId: string): CopyWorkflowInstruction;
  getExternalFallbackUrl(publicUrl: string): string;
}
