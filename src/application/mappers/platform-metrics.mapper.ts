import type { PlatformMetricsResponseDto } from '../../contracts/api/platform-metrics';
import type {
  PlatformMetricsContext,
  PlatformMetricsSnapshot,
  ServiceUtilization,
} from '../../domain/value-objects/platform-metrics';

function applyReachabilityStatus(
  row: ServiceUtilization,
  reachability: PlatformMetricsContext['services'][number]['reachability'] | undefined,
): ServiceUtilization['status'] {
  if (reachability === 'offline' && row.status === 'running') {
    return 'unhealthy';
  }
  if (reachability === 'online' && row.status === 'stopped') {
    return 'stopped';
  }
  return row.status;
}

export function mapPlatformMetricsDto(
  dto: PlatformMetricsResponseDto,
  context: PlatformMetricsContext,
): PlatformMetricsSnapshot {
  const reachabilityById = new Map(
    context.services.map((ref) => [ref.id, ref.reachability]),
  );
  const nameById = new Map(context.services.map((ref) => [ref.id, ref.name]));

  const dtoById = new Map(dto.services.map((row) => [row.serviceId, row]));

  const services: ServiceUtilization[] = context.services.map((ref) => {
    const fromApi = dtoById.get(ref.id);
    const base: ServiceUtilization = fromApi
      ? {
          serviceId: fromApi.serviceId,
          serviceName: fromApi.serviceName,
          cpuPercent: fromApi.cpuPercent,
          memoryMb: fromApi.memoryMb,
          memoryLimitMb: fromApi.memoryLimitMb,
          status: fromApi.status,
        }
      : {
          serviceId: ref.id,
          serviceName: ref.name,
          cpuPercent: 0,
          memoryMb: 0,
          memoryLimitMb: 0,
          status: 'stopped',
        };

    return {
      ...base,
      serviceName: nameById.get(ref.id) ?? base.serviceName,
      status: applyReachabilityStatus(base, reachabilityById.get(ref.id)),
    };
  });

  const runningContainers = services.filter((s) => s.status === 'running').length;

  return {
    collectedAt: dto.collectedAt,
    storage: dto.storage,
    services,
    utilizationHistory: [...dto.utilizationHistory],
    runningContainers,
    totalContainers: Math.max(dto.totalContainers, services.length),
  };
}
