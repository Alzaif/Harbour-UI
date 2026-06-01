import type { ServiceLauncherPort } from '../ports/service-launcher.port';
import { launchService } from '../use-cases/launch-service';
import { listServices } from '../use-cases/list-services';
import type { MessageBusPort } from '../../domain/ports/message-bus.port';
import type { ServiceRegistryPort } from '../../domain/ports/service-registry.port';

export function createServiceLauncherFacade(
  registry: ServiceRegistryPort,
  messageBus: MessageBusPort,
): ServiceLauncherPort {
  return {
    listServices: () => listServices(registry),
    launch: (serviceId) => launchService(registry, messageBus, serviceId),
  };
}
