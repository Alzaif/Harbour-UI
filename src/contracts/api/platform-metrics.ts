/**
 * Stable API shape for future stack / container metrics endpoints.
 * @see harbour-stack GET /api/stack (proxied on harbour.local in production)
 */

export const PLATFORM_METRICS_SCHEMA_ID = 'harbour.platform-metrics.v1' as const;

export interface PlatformMetricsVolumeDto {
  readonly name: string;
  readonly usedBytes: number;
  readonly totalBytes: number;
}

export interface PlatformMetricsServiceDto {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly cpuPercent: number;
  readonly memoryMb: number;
  readonly memoryLimitMb: number;
  readonly status: 'running' | 'stopped' | 'unhealthy';
}

export interface PlatformMetricsSampleDto {
  readonly timestamp: string;
  readonly cpuPercent: number;
  readonly memoryPercent: number;
}

export interface PlatformMetricsResponseDto {
  readonly schemaId: typeof PLATFORM_METRICS_SCHEMA_ID;
  readonly collectedAt: string;
  readonly runningContainers: number;
  readonly totalContainers: number;
  readonly storage: {
    readonly volumes: readonly PlatformMetricsVolumeDto[];
    readonly totalUsedBytes: number;
    readonly totalCapacityBytes: number;
  };
  readonly services: readonly PlatformMetricsServiceDto[];
  readonly utilizationHistory: readonly PlatformMetricsSampleDto[];
}
