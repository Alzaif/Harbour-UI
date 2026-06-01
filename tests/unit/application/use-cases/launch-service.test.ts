import { describe, expect, it, vi } from 'vitest';
import { ServiceNotFoundError } from '@/application/errors/service-not-found.error';
import { launchService } from '@/application/use-cases/launch-service';
import type { HarbourService } from '@/domain/entities/harbour-service';
import type { MessageBusPort } from '@/domain/ports/message-bus.port';
import type { ServiceRegistryPort } from '@/domain/ports/service-registry.port';

const notes: HarbourService = {
  id: 'notes',
  name: 'Notes',
  url: 'https://notes.harbour.local',
  description: 'Family notes',
  category: 'Knowledge',
  requiredScopes: [],
};

function createRegistry(services: readonly HarbourService[]): ServiceRegistryPort {
  return {
    listServices: vi.fn().mockResolvedValue(services),
  };
}

function createMessageBus(): MessageBusPort & { published: unknown[] } {
  const published: unknown[] = [];
  return {
    published,
    publish: vi.fn(async (message) => {
      published.push(message);
    }),
    subscribe: vi.fn(() => () => {}),
  };
}

describe('launchService', () => {
  it('publishes ServiceLaunched and returns the service URL', async () => {
    const registry = createRegistry([notes]);
    const bus = createMessageBus();

    const url = await launchService(registry, bus, 'notes');

    expect(url).toBe('https://notes.harbour.local');
    expect(bus.publish).toHaveBeenCalledOnce();
    expect(bus.published[0]).toMatchObject({
      type: 'harbour.domain.service-launched',
      service: notes,
    });
  });

  it('throws ServiceNotFoundError for unknown id', async () => {
    const registry = createRegistry([notes]);
    const bus = createMessageBus();

    await expect(launchService(registry, bus, 'missing')).rejects.toBeInstanceOf(
      ServiceNotFoundError,
    );
    expect(bus.publish).not.toHaveBeenCalled();
  });
});
