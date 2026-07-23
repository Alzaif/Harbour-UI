import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { HarbourProvider } from '@/bootstrap/harbour-context';
import type { HarbourDependencies } from '@/bootstrap/create-harbour-dependencies';
import type { HarbourService } from '@/domain/entities/harbour-service';
import type { PlatformMetricsSnapshot } from '@/domain/value-objects/platform-metrics';
import { LauncherPage } from '@/presentation/pages/LauncherPage';

const notes: HarbourService = {
  id: 'notes',
  name: 'Notes',
  url: 'https://notes.harbour.local',
  description: 'Family notes',
  category: 'Knowledge',
  requiredScopes: [],
};

const mockSnapshot: PlatformMetricsSnapshot = {
  collectedAt: '2026-05-28T12:00:00.000Z',
  runningContainers: 1,
  totalContainers: 1,
  storage: {
    volumes: [{ name: 'data', usedBytes: 1_000, totalBytes: 2_000 }],
    totalUsedBytes: 1_000,
    totalCapacityBytes: 2_000,
  },
  services: [
    {
      serviceId: 'notes',
      serviceName: 'Notes',
      cpuPercent: 10,
      memoryMb: 100,
      memoryLimitMb: 256,
      status: 'running',
    },
  ],
  utilizationHistory: [
    { timestamp: '2026-05-28T11:00:00.000Z', cpuPercent: 8, memoryPercent: 40 },
  ],
};

const shellProps = {
  homeUrl: 'http://localhost:5173',
  searchQuery: '',
  onSearchChange: vi.fn(),
  displayName: null as string | null,
  email: null as string | null,
  sessionStatus: 'ready' as const,
  sessionError: null,
  onOpenTheme: vi.fn(),
};

function baseDependencies(
  overrides: Partial<HarbourDependencies> = {},
): HarbourDependencies {
  return {
    serviceLauncher: {
      listServices: vi.fn().mockResolvedValue([notes]),
      launch: vi.fn(),
    },
    serviceHealth: {
      checkHealth: vi.fn().mockResolvedValue('online'),
    },
    platformMetrics: {
      getSnapshot: vi.fn().mockResolvedValue(mockSnapshot),
    },
    session: {
      getSession: vi.fn().mockResolvedValue(null),
      login: vi.fn(),
      logout: vi.fn().mockResolvedValue(undefined),
    },
    completeOAuthCallback: vi.fn(),
    ...overrides,
  };
}

function renderLauncher(dependencies: HarbourDependencies) {
  return render(
    <HarbourProvider dependencies={dependencies}>
      <LauncherPage {...shellProps} />
    </HarbourProvider>,
  );
}

describe('LauncherPage', () => {
  it('defaults to channel grid without a sidebar', async () => {
    renderLauncher(baseDependencies());

    expect(screen.getByRole('status')).toHaveTextContent(/loading harbour/i);

    await waitFor(() => {
      expect(screen.getByRole('region', { name: /applications/i })).toBeInTheDocument();
    });

    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /harbour/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open notes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open overview/i })).toBeInTheDocument();
    expect(screen.queryByText(/running containers/i)).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTitle('Online')).toBeInTheDocument();
    });
  });

  it('opens overview from the channel menu footer orb', async () => {
    renderLauncher(baseDependencies());

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /open overview/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /open overview/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^overview$/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/running containers/i)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /storage usage/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open channels/i })).toBeInTheDocument();
  });

  it('returns to channels from overview footer', async () => {
    renderLauncher(baseDependencies());

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /open overview/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /open overview/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /open channels/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /open channels/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /open notes/i })).toBeInTheDocument();
    });
  });

  it('shows error with retry when list fails', async () => {
    const listServices = vi
      .fn()
      .mockRejectedValueOnce(new Error('Failed to load'))
      .mockResolvedValueOnce([notes]);

    renderLauncher(
      baseDependencies({
        serviceLauncher: { listServices, launch: vi.fn() },
      }),
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Failed to load');
    });

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /open notes/i })).toBeInTheDocument();
    });
  });
});
