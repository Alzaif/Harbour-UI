import type { PlatformMetricsPort } from '../../domain/ports/platform-metrics.port';
import type {
  PlatformMetricsContext,
  PlatformMetricsSnapshot,
} from '../../domain/value-objects/platform-metrics';

export async function getPlatformMetrics(
  port: PlatformMetricsPort,
  context: PlatformMetricsContext,
): Promise<PlatformMetricsSnapshot> {
  if (context.services.length === 0) {
    return port.getSnapshot({ services: [] });
  }
  return port.getSnapshot(context);
}
