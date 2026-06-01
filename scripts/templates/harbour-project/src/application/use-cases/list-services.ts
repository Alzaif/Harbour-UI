import type { HarbourService } from '../../domain/entities/harbour-service';
import type { ServiceRegistryPort } from '../../domain/ports/service-registry.port';

export async function listServices(
  registry: ServiceRegistryPort,
): Promise<readonly HarbourService[]> {
  return registry.listServices();
}
