import type { HarbourService } from '../../domain/entities/harbour-service';
import type { ServiceRegistryPort } from '../../domain/ports/service-registry.port';
import {
  InvalidRegistryError,
  parseRegistryEntries,
} from './registry-entry.schema';

export interface JsonFileServiceRegistryOptions {
  readonly registryUrl?: string;
  readonly fetchFn?: typeof fetch;
}

const DEFAULT_REGISTRY_URL = '/config/services.registry.json';

export class JsonFileServiceRegistry implements ServiceRegistryPort {
  private cache: Promise<readonly HarbourService[]> | null = null;

  constructor(private readonly options: JsonFileServiceRegistryOptions = {}) {}

  listServices(): Promise<readonly HarbourService[]> {
    if (!this.cache) {
      this.cache = this.loadRegistry();
    }
    return this.cache;
  }

  /** Clears cached entries (useful in tests). */
  clearCache(): void {
    this.cache = null;
  }

  private async loadRegistry(): Promise<readonly HarbourService[]> {
    const fetchFn = this.options.fetchFn ?? fetch;
    const url = this.options.registryUrl ?? DEFAULT_REGISTRY_URL;
    let response: Response;
    try {
      response = await fetchFn(url);
    } catch (cause) {
      throw new InvalidRegistryError(
        `Failed to fetch registry from ${url}: ${cause instanceof Error ? cause.message : String(cause)}`,
      );
    }

    if (!response.ok) {
      throw new InvalidRegistryError(
        `Failed to fetch registry from ${url}: HTTP ${response.status}`,
      );
    }

    const data: unknown = await response.json();
    return parseRegistryEntries(data);
  }
}
