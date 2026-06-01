import { describe, expect, it } from 'vitest';
import {
  PLATFORM_METRICS_SCHEMA_ID,
  type PlatformMetricsResponseDto,
} from '@/contracts/api/platform-metrics';

describe('platform-metrics contract', () => {
  it('uses stable schema id and serialisable fields', () => {
    const dto: PlatformMetricsResponseDto = {
      schemaId: PLATFORM_METRICS_SCHEMA_ID,
      collectedAt: '2026-05-28T12:00:00.000Z',
      runningContainers: 4,
      totalContainers: 6,
      storage: {
        volumes: [{ name: 'data', usedBytes: 1, totalBytes: 2 }],
        totalUsedBytes: 1,
        totalCapacityBytes: 2,
      },
      services: [
        {
          serviceId: 'notes',
          serviceName: 'Notes',
          cpuPercent: 12,
          memoryMb: 128,
          memoryLimitMb: 256,
          status: 'running',
        },
      ],
      utilizationHistory: [
        { timestamp: '2026-05-28T11:00:00.000Z', cpuPercent: 10, memoryPercent: 50 },
      ],
    };

    const json = JSON.parse(JSON.stringify(dto)) as PlatformMetricsResponseDto;
    expect(json.schemaId).toBe('harbour.platform-metrics.v1');
    expect(json.services[0]?.serviceId).toBe('notes');
  });
});
