import { useMemo, useState, type ReactNode } from 'react';
import { AppWidgetDashboard } from '../components/AppWidgetDashboard';
import { ChannelMenuFooter } from '../components/ChannelMenuFooter';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { PlatformDashboard } from '../components/PlatformDashboard';
import { ShellLayout, type ShellLayoutProps } from '../components/ShellLayout';
import { usePlatformMetrics } from '../hooks/usePlatformMetrics';
import { useServiceHealth } from '../hooks/useServiceHealth';
import { useServiceLauncher } from '../hooks/useServiceLauncher';

export type LauncherView = 'channels' | 'overview';

export interface LauncherPageProps
  extends Pick<
    ShellLayoutProps,
    | 'displayName'
    | 'email'
    | 'sessionStatus'
    | 'sessionError'
    | 'onOpenTheme'
    | 'onSignIn'
    | 'onSignOut'
    | 'signOutPending'
  > {
  readonly homeUrl: string;
  readonly searchQuery: string;
  readonly onSearchChange: (query: string) => void;
}

function matchesSearch(
  service: { name: string; description: string; category: string },
  query: string,
): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    service.name.toLowerCase().includes(q) ||
    service.description.toLowerCase().includes(q) ||
    service.category.toLowerCase().includes(q)
  );
}

function countOnline(
  services: readonly { id: string }[],
  healthById: Readonly<Record<string, string>>,
): number {
  return services.filter((s) => healthById[s.id] === 'online').length;
}

export function LauncherPage({
  homeUrl,
  searchQuery,
  onSearchChange,
  ...shellProps
}: LauncherPageProps) {
  const { status, services, error, launch, reload } = useServiceLauncher();
  const healthById = useServiceHealth(services);
  const {
    status: metricsStatus,
    snapshot,
    error: metricsError,
    reload: reloadMetrics,
  } = usePlatformMetrics(services, healthById);
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<LauncherView>('channels');

  const filteredServices = useMemo(
    () => services.filter((s) => matchesSearch(s, searchQuery)),
    [services, searchQuery],
  );

  const handleLaunch = async (serviceId: string) => {
    setLaunchingId(serviceId);
    try {
      await launch(serviceId);
    } finally {
      setLaunchingId(null);
    }
  };

  if (status === 'loading') {
    return <LoadingState message="Loading Harbour…" />;
  }

  if (status === 'error' && error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  const isLaunching = status === 'launching';

  let main: ReactNode;
  if (activeView === 'channels') {
    main =
      filteredServices.length === 0 ? (
        <p className="dashboard__empty">No apps match your search.</p>
      ) : (
        <AppWidgetDashboard
          services={filteredServices}
          healthById={healthById}
          disabled={isLaunching}
          launchingId={launchingId}
          onLaunch={(id) => void handleLaunch(id)}
        />
      );
  } else if (metricsStatus === 'loading' && !snapshot) {
    main = <LoadingState message="Loading stack metrics…" />;
  } else if (metricsStatus === 'error' && metricsError && !snapshot) {
    main = <ErrorState message={metricsError} onRetry={reloadMetrics} />;
  } else if (snapshot) {
    main = (
      <PlatformDashboard
        snapshot={snapshot}
        onlineServiceCount={countOnline(services, healthById)}
        totalServiceCount={services.length}
      />
    );
  } else {
    main = <LoadingState message="Loading stack metrics…" />;
  }

  return (
    <ShellLayout
      {...shellProps}
      homeUrl={homeUrl}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      searchDisabled={activeView !== 'channels'}
      className="shell--channel-menu"
    >
      <div
        className={`launcher${activeView === 'channels' ? ' launcher--channels' : ' launcher--overview'}`}
        aria-busy={isLaunching}
      >
        {error ? <ErrorState message={error} /> : null}
        {main}
        <ChannelMenuFooter
          activeView={activeView}
          onOpenChannels={() => setActiveView('channels')}
          onOpenOverview={() => setActiveView('overview')}
          onOpenTheme={shellProps.onOpenTheme}
        />
      </div>
    </ShellLayout>
  );
}
