import { mapPlatformMetricsDto } from '../../application/mappers/platform-metrics.mapper';
import type { PlatformMetricsResponseDto } from '../../contracts/api/platform-metrics';
import { PLATFORM_METRICS_SCHEMA_ID } from '../../contracts/api/platform-metrics';
import type { PlatformMetricsPort } from '../../domain/ports/platform-metrics.port';
import type {
  PlatformMetricsContext,
  PlatformMetricsSnapshot,
} from '../../domain/value-objects/platform-metrics';

export interface HttpPlatformMetricsAdapterOptions {
  readonly stackUrl: string;
  readonly fallback?: PlatformMetricsPort;
}

export class HttpPlatformMetricsAdapter implements PlatformMetricsPort {
  constructor(private readonly options: HttpPlatformMetricsAdapterOptions) {}

  async getSnapshot(context: PlatformMetricsContext): Promise<PlatformMetricsSnapshot> {
    try {
      const response = await fetch(this.options.stackUrl, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Stack metrics failed (${response.status})`);
      }

      const dto = (await response.json()) as PlatformMetricsResponseDto;
      if (dto.schemaId !== PLATFORM_METRICS_SCHEMA_ID) {
        throw new Error(`Unexpected metrics schema: ${String(dto.schemaId)}`);
      }

      return mapPlatformMetricsDto(dto, context);
    } catch (error) {
      if (this.options.fallback) {
        return this.options.fallback.getSnapshot(context);
      }
      throw error;
    }
  }
}
