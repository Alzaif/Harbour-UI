import type { HarbourService } from '../entities/harbour-service';

/** Outbound port for loading the service launcher registry. */
export interface ServiceRegistryPort {
  listServices(): Promise<readonly HarbourService[]>;
}
