import type { ServiceReachability } from '../ports/service-health.port';

export interface StorageVolume {
  readonly name: string;
  readonly usedBytes: number;
  readonly totalBytes: number;
}

export interface ServiceUtilization {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly cpuPercent: number;
  readonly memoryMb: number;
  readonly memoryLimitMb: number;
  readonly status: 'running' | 'stopped' | 'unhealthy';
}

export interface UtilizationSample {
  readonly timestamp: string;
  readonly cpuPercent: number;
  readonly memoryPercent: number;
}

export interface PlatformMetricsSnapshot {
  readonly collectedAt: string;
  readonly storage: {
    readonly volumes: readonly StorageVolume[];
    readonly totalUsedBytes: number;
    readonly totalCapacityBytes: number;
  };
  readonly services: readonly ServiceUtilization[];
  readonly utilizationHistory: readonly UtilizationSample[];
  readonly runningContainers: number;
  readonly totalContainers: number;
}

export interface PlatformMetricsServiceRef {
  readonly id: string;
  readonly name: string;
  readonly reachability: ServiceReachability | 'checking';
}

export interface PlatformMetricsContext {
  readonly services: readonly PlatformMetricsServiceRef[];
}
