import { describe, expect, it } from 'vitest';
import { SimulatedPlatformMetricsAdapter } from '@/infrastructure/adapters/simulated-platform-metrics.adapter';

describe('SimulatedPlatformMetricsAdapter', () => {
  it('returns storage and per-service utilisation from context', async () => {
    const adapter = new SimulatedPlatformMetricsAdapter();
    const snapshot = await adapter.getSnapshot({
      services: [
        { id: 'notes', name: 'Notes', reachability: 'online' },
        { id: 'board', name: 'Board', reachability: 'offline' },
      ],
    });

    expect(snapshot.services).toHaveLength(2);
    expect(snapshot.storage.volumes.length).toBeGreaterThan(0);
    expect(snapshot.utilizationHistory.length).toBe(12);
    expect(snapshot.runningContainers).toBe(1);
    expect(snapshot.services.find((s) => s.serviceId === 'board')?.status).toBe(
      'unhealthy',
    );
  });

  it('returns empty service list when no services registered', async () => {
    const adapter = new SimulatedPlatformMetricsAdapter();
    const snapshot = await adapter.getSnapshot({ services: [] });

    expect(snapshot.services).toEqual([]);
    expect(snapshot.storage.totalCapacityBytes).toBeGreaterThan(0);
  });
});
