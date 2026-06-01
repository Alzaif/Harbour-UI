import { useCallback } from 'react';
import { useHarbourDependencies } from '../../bootstrap/harbour-context';
import { useSession, type UseSessionResult } from './useSession';

export interface UseAuthResult extends UseSessionResult {
  readonly isAuthenticated: boolean;
  readonly login: () => void;
  readonly logout: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const { session: sessionPort } = useHarbourDependencies();
  const sessionResult = useSession();

  const login = useCallback(() => {
    sessionPort.login();
  }, [sessionPort]);

  const logout = useCallback(async () => {
    await sessionPort.logout();
    sessionResult.reload();
  }, [sessionPort, sessionResult]);

  return {
    ...sessionResult,
    isAuthenticated: sessionResult.status === 'ready' && sessionResult.session !== null,
    login,
    logout,
  };
}
