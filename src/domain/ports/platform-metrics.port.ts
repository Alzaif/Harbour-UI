import type {
  PlatformMetricsContext,
  PlatformMetricsSnapshot,
} from '../value-objects/platform-metrics';

export interface PlatformMetricsPort {
  getSnapshot(context: PlatformMetricsContext): Promise<PlatformMetricsSnapshot>;
}
