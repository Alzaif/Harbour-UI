import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PlatformMetricsPort } from '@/domain/ports/platform-metrics.port';
import { HttpPlatformMetricsAdapter } from '@/infrastructure/adapters/http-platform-metrics.adapter';

const dto = {
  schemaId: 'harbour.platform-metrics.v1',
  collectedAt: '2026-05-28T12:00:00.000Z',
  runningContainers: 1,
  totalContainers: 1,
  storage: { volumes: [], totalUsedBytes: 0, totalCapacityBytes: 0 },
  services: [
    {
      serviceId: 'notes',
      serviceName: 'Notes',
      cpuPercent: 5,
      memoryMb: 64,
      memoryLimitMb: 256,
      status: 'running',
    },
  ],
  utilizationHistory: [],
};

describe('HttpPlatformMetricsAdapter', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('maps stack API response to domain snapshot', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => dto,
      } as Response),
    );

    const adapter = new HttpPlatformMetricsAdapter({ stackUrl: '/api/stack' });
    const snapshot = await adapter.getSnapshot({
      services: [{ id: 'notes', name: 'Notes', reachability: 'online' }],
    });

    expect(snapshot.services[0]?.cpuPercent).toBe(5);
    expect(fetch).toHaveBeenCalledWith(
      '/api/stack',
      expect.objectContaining({ credentials: 'include' }),
    );
  });

  it('uses fallback when stack API fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 } as Response));

    const fallback: PlatformMetricsPort = {
      getSnapshot: vi.fn().mockResolvedValue({
        collectedAt: '2026-01-01T00:00:00.000Z',
        runningContainers: 0,
        totalContainers: 0,
        storage: { volumes: [], totalUsedBytes: 0, totalCapacityBytes: 0 },
        services: [],
        utilizationHistory: [],
      }),
    };

    const adapter = new HttpPlatformMetricsAdapter({
      stackUrl: '/api/stack',
      fallback,
    });

    await adapter.getSnapshot({ services: [] });
    expect(fallback.getSnapshot).toHaveBeenCalledOnce();
  });
});
