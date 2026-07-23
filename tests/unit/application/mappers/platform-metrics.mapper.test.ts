import { describe, expect, it } from 'vitest';
import { mapPlatformMetricsDto } from '@/application/mappers/platform-metrics.mapper';
import type { PlatformMetricsResponseDto } from '@/contracts/api/platform-metrics';

const dto: PlatformMetricsResponseDto = {
  schemaId: 'harbour.platform-metrics.v1',
  collectedAt: '2026-05-28T12:00:00.000Z',
  runningContainers: 1,
  totalContainers: 2,
  storage: {
    volumes: [],
    totalUsedBytes: 0,
    totalCapacityBytes: 0,
  },
  services: [
    {
      serviceId: 'notes',
      serviceName: 'Notes',
      cpuPercent: 20,
      memoryMb: 100,
      memoryLimitMb: 256,
      status: 'running',
    },
  ],
  utilizationHistory: [],
};

describe('mapPlatformMetricsDto', () => {
  it('marks running service unhealthy when health probe is offline', () => {
    const snapshot = mapPlatformMetricsDto(dto, {
      services: [
        { id: 'notes', name: 'Notes', reachability: 'offline' },
        { id: 'board', name: 'Board', reachability: 'online' },
      ],
    });

    expect(snapshot.services.find((s) => s.serviceId === 'notes')?.status).toBe('unhealthy');
    expect(snapshot.services.find((s) => s.serviceId === 'board')?.status).toBe('stopped');
  });
});
