import type { HarbourService } from '../../domain/entities/harbour-service';

/** Inbound port used by presentation to launch a service. */
export interface ServiceLauncherPort {
  listServices(): Promise<readonly HarbourService[]>;
  launch(serviceId: string): Promise<void>;
}
