import { useCallback, useEffect, useRef, useState } from 'react';
import { getPlatformMetrics } from '../../application/use-cases/get-platform-metrics';
import type { HarbourService } from '../../domain/entities/harbour-service';
import type { PlatformMetricsSnapshot } from '../../domain/value-objects/platform-metrics';
import { useHarbourDependencies } from '../../bootstrap/harbour-context';
import type { ServiceHealthUiStatus } from './useServiceHealth';

const POLL_INTERVAL_MS = 60_000;

export type PlatformMetricsStatus = 'loading' | 'ready' | 'error';

export interface UsePlatformMetricsResult {
  readonly status: PlatformMetricsStatus;
  readonly snapshot: PlatformMetricsSnapshot | null;
  readonly error: string | null;
  readonly reload: () => void;
}

export function usePlatformMetrics(
  services: readonly HarbourService[],
  healthById: Readonly<Record<string, ServiceHealthUiStatus>>,
): UsePlatformMetricsResult {
  const { platformMetrics } = useHarbourDependencies();
  const [status, setStatus] = useState<PlatformMetricsStatus>('loading');
  const [snapshot, setSnapshot] = useState<PlatformMetricsSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const reload = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!snapshotRef.current) {
        setStatus('loading');
      }
      setError(null);
      try {
        const context = {
          services: services.map((s) => ({
            id: s.id,
            name: s.name,
            reachability: healthById[s.id] ?? 'checking',
          })),
        };
        const result = await getPlatformMetrics(platformMetrics, context);
        if (cancelled) return;
        setSnapshot(result);
        setStatus('ready');
      } catch (e) {
        if (cancelled) return;
        setSnapshot(null);
        setError(e instanceof Error ? e.message : 'Failed to load metrics');
        setStatus('error');
      }
    }

    void load();
    const interval = setInterval(() => void load(), POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [platformMetrics, services, healthById, reloadToken]);

  return { status, snapshot, error, reload };
}
