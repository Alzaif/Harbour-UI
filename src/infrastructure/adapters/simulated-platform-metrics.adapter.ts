import type { PlatformMetricsPort } from '../../domain/ports/platform-metrics.port';
import type {
  PlatformMetricsContext,
  PlatformMetricsSnapshot,
  ServiceUtilization,
  StorageVolume,
  UtilizationSample,
} from '../../domain/value-objects/platform-metrics';

const GIB = 1024 ** 3;

function hashSeed(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) {
    h = (h * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function pseudoRandom(seed: number, offset: number): number {
  const x = Math.sin(seed + offset) * 10_000;
  return x - Math.floor(x);
}

function serviceStatus(
  reachability: PlatformMetricsContext['services'][number]['reachability'],
): ServiceUtilization['status'] {
  if (reachability === 'checking') return 'running';
  if (reachability === 'online') return 'running';
  return 'unhealthy';
}

function buildVolumes(serviceCount: number, now: number): StorageVolume[] {
  const baseVolumes: StorageVolume[] = [
    {
      name: 'harbour-data',
      usedBytes: Math.round(42 * GIB + (now % 120) * 50 * 1024 * 1024),
      totalBytes: 128 * GIB,
    },
    {
      name: 'docker-volumes',
      usedBytes: Math.round(18 * GIB + serviceCount * 0.4 * GIB),
      totalBytes: 64 * GIB,
    },
    {
      name: 'backups',
      usedBytes: Math.round(9 * GIB + (now % 30) * 100 * 1024 * 1024),
      totalBytes: 32 * GIB,
    },
  ];
  return baseVolumes;
}

function buildHistory(seed: number, now: number): UtilizationSample[] {
  const points: UtilizationSample[] = [];
  for (let i = 11; i >= 0; i--) {
    const t = new Date(now - i * 5 * 60_000);
    const cpu = 18 + pseudoRandom(seed, i) * 42 + (i === 0 ? 4 : 0);
    const memory = 45 + pseudoRandom(seed + 7, i) * 28;
    points.push({
      timestamp: t.toISOString(),
      cpuPercent: Math.round(cpu * 10) / 10,
      memoryPercent: Math.round(memory * 10) / 10,
    });
  }
  return points;
}

/**
 * Derives plausible dashboard metrics from registered services until a real stack API exists.
 */
export class SimulatedPlatformMetricsAdapter implements PlatformMetricsPort {
  async getSnapshot(context: PlatformMetricsContext): Promise<PlatformMetricsSnapshot> {
    const now = Date.now();
    const seed = context.services.reduce((acc, s) => acc + hashSeed(s.id), 0);

    const services: ServiceUtilization[] = context.services.map((ref, index) => {
      const memLimit = 256 + (hashSeed(ref.id) % 5) * 128;
      const cpu =
        ref.reachability === 'offline'
          ? 0
          : Math.round((8 + pseudoRandom(seed, index * 3) * 55) * 10) / 10;
      const memoryMb =
        ref.reachability === 'offline'
          ? 0
          : Math.round(memLimit * (0.35 + pseudoRandom(seed + 2, index) * 0.45));
      return {
        serviceId: ref.id,
        serviceName: ref.name,
        cpuPercent: cpu,
        memoryMb,
        memoryLimitMb: memLimit,
        status: serviceStatus(ref.reachability),
      };
    });

    const volumes = buildVolumes(context.services.length, now);
    const totalUsedBytes = volumes.reduce((sum, v) => sum + v.usedBytes, 0);
    const totalCapacityBytes = volumes.reduce((sum, v) => sum + v.totalBytes, 0);

    const runningContainers = services.filter((s) => s.status === 'running').length;
    const totalContainers = Math.max(services.length, context.services.length);

    return {
      collectedAt: new Date(now).toISOString(),
      storage: { volumes, totalUsedBytes, totalCapacityBytes },
      services,
      utilizationHistory: buildHistory(seed, now),
      runningContainers,
      totalContainers: totalContainers || 6,
    };
  }
}
