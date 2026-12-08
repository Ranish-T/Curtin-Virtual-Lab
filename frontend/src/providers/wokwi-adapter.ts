import { SimulationProviderAdapter, ProviderCapabilities, EmbedOptions, CopyWorkflowInstruction } from './types';

export class WokwiProviderAdapter implements SimulationProviderAdapter {
  public readonly providerId = 'wokwi';
  public readonly providerName = 'Wokwi Electronics Simulator';
  public readonly description = 'High-fidelity cloud-based simulation for Arduino, ESP32, and digital sensors';
  public readonly supportedDomains = ['wokwi.com', 'www.wokwi.com'];

  public readonly capabilities: ProviderCapabilities = {
    supportsPublicProjects: true,
    supportsIframeEmbedding: true,
    supportsSimulation: true,
    supportsCodeViewing: true,
    supportsCodeEditing: true, // within Wokwi interface
    supportsProjectCopying: true,
    supportsRemixing: true,
    supportsStudentShareLinks: true,
    supportsDocumentedPostMessage: false, // cross-origin security boundary
    supportsOfficialApi: false, // no client-side DOM manipulation
  };

  private readonly WOKWI_PROJECT_REGEX = /^https?:\/\/(?:www\.)?wokwi\.com\/projects\/(\d+)(?:\/.*)?$/;

  public validatePublicProjectUrl(url: string): { isValid: boolean; error?: string } {
    if (!url || typeof url !== 'string') {
      return { isValid: false, error: 'Project URL is required.' };
    }

    const trimmed = url.trim();

    // Security: Enforce HTTPS
    if (!trimmed.startsWith('https://')) {
      return { isValid: false, error: 'Only secure HTTPS Wokwi URLs are permitted.' };
    }

    try {
      const parsed = new URL(trimmed);
      if (!this.supportedDomains.includes(parsed.hostname.toLowerCase())) {
        return {
          isValid: false,
          error: `Invalid domain '${parsed.hostname}'. URL must be from wokwi.com.`,
        };
      }

      const match = trimmed.match(this.WOKWI_PROJECT_REGEX);
      if (!match || !match[1]) {
        return {
          isValid: false,
          error: 'URL does not match standard Wokwi project pattern: https://wokwi.com/projects/<project_id>',
        };
      }

      return { isValid: true };
    } catch {
      return { isValid: false, error: 'Malformed URL.' };
    }
  }

  public extractProjectId(url: string): string | null {
    const validation = this.validatePublicProjectUrl(url);
    if (!validation.isValid) return null;
    const match = url.trim().match(this.WOKWI_PROJECT_REGEX);
    return match ? match[1] : null;
  }

  public resolveEmbedUrl(publicUrl: string, options?: EmbedOptions): string | null {
    const projectId = this.extractProjectId(publicUrl);
    if (!projectId) return null;

    // Build the embeddable project URL
    const url = new URL(`https://wokwi.com/projects/${projectId}`);
    if (options?.view) {
      url.searchParams.set('view', options.view);
    }
    if (options?.theme) {
      url.searchParams.set('theme', options.theme);
    }
    return url.toString();
  }

  public getCopyWorkflow(_projectId: string): CopyWorkflowInstruction {
    return {
      providerName: this.providerName,
      steps: [
        'Open the lecturer reference project in a new tab using the button below.',
        'In the top menu bar of Wokwi, click the "Duplicate" or "Save" button to create your own independent project.',
        'Modify the circuit or Arduino C++ code as required by the experiment procedure.',
        'Copy your new unique project URL from your browser address bar (e.g. https://wokwi.com/projects/...).',
        'Return here and paste your URL into the "My Practice Simulation" box to link your project.',
      ],
      copyActionUrlTemplate: (id: string) => `https://wokwi.com/projects/${id}`,
      notes: 'The lecturer master project is protected and will never be modified. Your independent project URL will be saved to your student profile.',
    };
  }

  public getExternalFallbackUrl(publicUrl: string): string {
    const projectId = this.extractProjectId(publicUrl);
    return projectId ? `https://wokwi.com/projects/${projectId}` : publicUrl;
  }
}

export const wokwiAdapter = new WokwiProviderAdapter();
