import type { HarbourServiceLaunchedV1 } from '../../contracts/events/harbour.service-launched.v1';
import type { ServiceLaunchedEvent } from '../../domain/events/service-launched';

export function mapServiceLaunchedToV1(
  event: ServiceLaunchedEvent,
): HarbourServiceLaunchedV1 {
  return {
    schema: 'harbour.service-launched.v1',
    occurredAt: event.occurredAt,
    serviceId: event.service.id,
    serviceName: event.service.name,
    serviceUrl: event.service.url,
  };
}
