import { SimulationProviderAdapter } from './types';
import { wokwiAdapter } from './wokwi-adapter';

class SimulationProviderRegistry {
  private adapters = new Map<string, SimulationProviderAdapter>();

  constructor() {
    // Register default providers
    this.register(wokwiAdapter);
  }

  public register(adapter: SimulationProviderAdapter): void {
    this.adapters.set(adapter.providerId, adapter);
  }

  public get(providerId: string): SimulationProviderAdapter | undefined {
    return this.adapters.get(providerId);
  }

  public getAll(): SimulationProviderAdapter[] {
    return Array.from(this.adapters.values());
  }

  public detectProviderByUrl(url: string): SimulationProviderAdapter | null {
    if (!url) return null;
    try {
      const parsed = new URL(url.trim());
      const hostname = parsed.hostname.toLowerCase();
      for (const adapter of this.adapters.values()) {
        if (adapter.supportedDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`))) {
          return adapter;
        }
      }
    } catch {
      return null;
    }
    return null;
  }
}

export const providerRegistry = new SimulationProviderRegistry();
