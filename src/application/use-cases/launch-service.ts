import { ServiceNotFoundError } from '../errors/service-not-found.error';
import type { ServiceLaunchedEvent } from '../../domain/events/service-launched';
import type { MessageBusPort } from '../../domain/ports/message-bus.port';
import type { ServiceRegistryPort } from '../../domain/ports/service-registry.port';

export async function launchService(
  registry: ServiceRegistryPort,
  messageBus: MessageBusPort,
  serviceId: string,
): Promise<string> {
  const services = await registry.listServices();
  const service = services.find((s) => s.id === serviceId);
  if (!service) {
    throw new ServiceNotFoundError(serviceId);
  }

  const event: ServiceLaunchedEvent = {
    type: 'harbour.domain.service-launched',
    occurredAt: new Date().toISOString(),
    service,
  };
  await messageBus.publish(event);

  return service.url;
}
