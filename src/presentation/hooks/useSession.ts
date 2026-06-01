import { useCallback, useEffect, useState } from 'react';
import type { Session } from '../../application/ports/session.port';
import { useHarbourDependencies } from '../../bootstrap/harbour-context';

export type SessionStatus = 'loading' | 'ready' | 'error';

export interface UseSessionResult {
  readonly status: SessionStatus;
  readonly session: Session | null;
  readonly error: string | null;
  readonly reload: () => void;
}

export function useSession(): UseSessionResult {
  const { session: sessionPort } = useHarbourDependencies();
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const reload = useCallback(() => {
    setReloadToken((t) => t + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setStatus('loading');
      setError(null);
      try {
        const result = await sessionPort.getSession();
        if (cancelled) return;
        setSession(result);
        setStatus('ready');
      } catch (e) {
        if (cancelled) return;
        setSession(null);
        setError(e instanceof Error ? e.message : 'Failed to load session');
        setStatus('error');
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [sessionPort, reloadToken]);

  return { status, session, error, reload };
}
