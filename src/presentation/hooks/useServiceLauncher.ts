import { useCallback, useEffect, useState } from 'react';
import type { HarbourService } from '../../domain/entities/harbour-service';
import { useHarbourDependencies } from '../../bootstrap/harbour-context';
import { hasRequiredScopes } from '../../shared/scopes';
import { useAuth } from './useAuth';

export type LauncherStatus = 'loading' | 'ready' | 'error' | 'launching';

export interface UseServiceLauncherResult {
  readonly status: LauncherStatus;
  readonly services: readonly HarbourService[];
  readonly error: string | null;
  readonly launch: (serviceId: string) => Promise<void>;
  readonly reload: () => void;
}

export function useServiceLauncher(): UseServiceLauncherResult {
  const { serviceLauncher } = useHarbourDependencies();
  const { session, status: authStatus } = useAuth();
  const [status, setStatus] = useState<LauncherStatus>('loading');
  const [services, setServices] = useState<readonly HarbourService[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (authStatus === 'loading') {
        return;
      }
      setStatus('loading');
      setError(null);
      try {
        const list = await serviceLauncher.listServices();
        const userScopes = session?.scopes ?? [];
        const visible = list.filter((service) =>
          hasRequiredScopes(userScopes, service.requiredScopes),
        );
        if (cancelled) return;
        setServices(visible);
        setStatus('ready');
      } catch (e) {
        if (cancelled) return;
        setServices([]);
        setError(e instanceof Error ? e.message : 'Failed to load services');
        setStatus('error');
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [serviceLauncher, reloadToken, authStatus, session]);

  const launch = useCallback(
    async (serviceId: string) => {
      setStatus('launching');
      setError(null);
      try {
        const url = await serviceLauncher.launch(serviceId);
        window.location.assign(url);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to launch service');
        setStatus('ready');
      }
    },
    [serviceLauncher],
  );

  return { status, services, error, launch, reload };
}
