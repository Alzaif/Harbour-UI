import { describe, expect, it } from 'vitest';
import {
  InvalidRegistryError,
  parseRegistryEntries,
} from '@/infrastructure/adapters/registry-entry.schema';
import { JsonFileServiceRegistry } from '@/infrastructure/adapters/json-file-service-registry';

describe('parseRegistryEntries', () => {
  it('parses valid registry rows', () => {
    const services = parseRegistryEntries([
      {
        id: 'notes',
        name: 'Notes',
        url: 'https://notes.harbour.local',
        description: 'Family notes',
        requiredScopes: [],
      },
    ]);

    expect(services).toHaveLength(1);
    expect(services[0]?.id).toBe('notes');
    expect(services[0]?.category).toBe('General');
  });

  it('parses category when provided', () => {
    const services = parseRegistryEntries([
      {
        id: 'tasks',
        name: 'Tasks',
        url: 'https://tasks.harbour.local',
        description: 'Shared tasks',
        category: 'Productivity',
      },
    ]);

    expect(services[0]?.category).toBe('Productivity');
  });

  it('throws InvalidRegistryError for non-array input', () => {
    expect(() => parseRegistryEntries({})).toThrow(InvalidRegistryError);
  });

  it('throws InvalidRegistryError for missing id', () => {
    expect(() =>
      parseRegistryEntries([{ name: 'X', url: 'https://x', description: 'd' }]),
    ).toThrow(InvalidRegistryError);
  });
});

describe('JsonFileServiceRegistry', () => {
  it('loads services via fetch', async () => {
    const registry = new JsonFileServiceRegistry({
      registryUrl: '/config/services.registry.json',
      fetchFn: async () =>
        new Response(
          JSON.stringify([
            {
              id: 'tasks',
              name: 'Tasks',
              url: 'https://tasks.harbour.local',
              description: 'Shared tasks',
            },
          ]),
          { status: 200 },
        ),
    });

    const services = await registry.listServices();
    expect(services).toHaveLength(1);
    expect(services[0]?.name).toBe('Tasks');
  });

  it('throws when fetch fails', async () => {
    const registry = new JsonFileServiceRegistry({
      fetchFn: async () => new Response('', { status: 404 }),
    });

    await expect(registry.listServices()).rejects.toThrow(InvalidRegistryError);
  });
});
