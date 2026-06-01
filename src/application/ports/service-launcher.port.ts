import type { HarbourService } from '../../domain/entities/harbour-service';

/** Inbound port used by presentation to launch a service. */
export interface ServiceLauncherPort {
  listServices(): Promise<readonly HarbourService[]>;
  /** Resolves the service URL after launch side effects (e.g. domain event). */
  launch(serviceId: string): Promise<string>;
}
