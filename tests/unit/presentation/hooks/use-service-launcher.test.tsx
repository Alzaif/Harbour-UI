import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { HarbourProvider } from '@/bootstrap/harbour-context';
import type { HarbourDependencies } from '@/bootstrap/create-harbour-dependencies';
import type { HarbourService } from '@/domain/entities/harbour-service';
import { useServiceLauncher } from '@/presentation/hooks/useServiceLauncher';

const notes: HarbourService = {
  id: 'notes',
  name: 'Notes',
  url: 'https://notes.harbour.local',
  description: 'Family notes',
  category: 'Knowledge',
  requiredScopes: [],
};

function createWrapper(dependencies: HarbourDependencies) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <HarbourProvider dependencies={dependencies}>{children}</HarbourProvider>
    );
  };
}

describe('useServiceLauncher', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('loads services on mount', async () => {
    const dependencies: HarbourDependencies = {
      serviceLauncher: {
        listServices: vi.fn().mockResolvedValue([notes]),
        launch: vi.fn(),
      },
      serviceHealth: { checkHealth: vi.fn() },
      platformMetrics: { getSnapshot: vi.fn() },
      session: {
        getSession: vi.fn().mockResolvedValue(null),
        login: vi.fn(),
        logout: vi.fn().mockResolvedValue(undefined),
      },
      completeOAuthCallback: vi.fn(),
    };

    const { result } = renderHook(() => useServiceLauncher(), {
      wrapper: createWrapper(dependencies),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(result.current.services).toEqual([notes]);
  });

  it('sets error state when list fails', async () => {
    const dependencies: HarbourDependencies = {
      serviceLauncher: {
        listServices: vi.fn().mockRejectedValue(new Error('Registry unavailable')),
        launch: vi.fn(),
      },
      serviceHealth: { checkHealth: vi.fn() },
      platformMetrics: { getSnapshot: vi.fn() },
      session: {
        getSession: vi.fn().mockResolvedValue(null),
        login: vi.fn(),
        logout: vi.fn().mockResolvedValue(undefined),
      },
      completeOAuthCallback: vi.fn(),
    };

    const { result } = renderHook(() => useServiceLauncher(), {
      wrapper: createWrapper(dependencies),
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('Registry unavailable');
  });

  it('redirects on launch', async () => {
    const assign = vi.fn();
    vi.stubGlobal('location', { ...window.location, assign });

    const dependencies: HarbourDependencies = {
      serviceLauncher: {
        listServices: vi.fn().mockResolvedValue([notes]),
        launch: vi.fn().mockResolvedValue('https://notes.harbour.local'),
      },
      serviceHealth: { checkHealth: vi.fn() },
      platformMetrics: { getSnapshot: vi.fn() },
      session: {
        getSession: vi.fn().mockResolvedValue(null),
        login: vi.fn(),
        logout: vi.fn().mockResolvedValue(undefined),
      },
      completeOAuthCallback: vi.fn(),
    };

    const { result } = renderHook(() => useServiceLauncher(), {
      wrapper: createWrapper(dependencies),
    });

    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      await result.current.launch('notes');
    });

    expect(assign).toHaveBeenCalledWith('https://notes.harbour.local');
  });
});
