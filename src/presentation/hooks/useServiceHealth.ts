import { useEffect, useState } from 'react';
import type { HarbourService } from '../../domain/entities/harbour-service';
import type { ServiceReachability } from '../../domain/ports/service-health.port';
import { useHarbourDependencies } from '../../bootstrap/harbour-context';

export type ServiceHealthUiStatus = 'checking' | ServiceReachability;

const POLL_INTERVAL_MS = 30_000;

export function useServiceHealth(
  services: readonly HarbourService[],
): Readonly<Record<string, ServiceHealthUiStatus>> {
  const { serviceHealth } = useHarbourDependencies();
  const [healthById, setHealthById] = useState<Record<string, ServiceHealthUiStatus>>({});

  useEffect(() => {
    if (services.length === 0) {
      setHealthById({});
      return;
    }

    let cancelled = false;

    setHealthById((prev) => {
      const next: Record<string, ServiceHealthUiStatus> = {};
      for (const service of services) {
        next[service.id] = prev[service.id] ?? 'checking';
      }
      return next;
    });

    async function probeAll() {
      const results = await Promise.all(
        services.map(async (service) => ({
          id: service.id,
          status: await serviceHealth.checkHealth(service.url),
        })),
      );
      if (cancelled) return;
      setHealthById(Object.fromEntries(results.map((r) => [r.id, r.status])));
    }

    void probeAll();
    const interval = setInterval(() => void probeAll(), POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [services, serviceHealth]);

  return healthById;
}
