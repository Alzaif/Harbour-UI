import type { HarbourService } from '../entities/harbour-service';

/** Raised when the user opens a service from the shell (redirect launch). */
export interface ServiceLaunchedEvent {
  readonly type: 'harbour.domain.service-launched';
  readonly occurredAt: string;
  readonly service: HarbourService;
}
