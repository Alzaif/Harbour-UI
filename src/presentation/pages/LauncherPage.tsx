import { useMemo, useState, type ReactNode } from 'react';
import { AppSidebar } from '../components/AppSidebar';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { PlatformDashboard } from '../components/PlatformDashboard';
import { ShellLayout, type ShellLayoutProps } from '../components/ShellLayout';
import { usePlatformMetrics } from '../hooks/usePlatformMetrics';
import { useServiceHealth } from '../hooks/useServiceHealth';
import { useServiceLauncher } from '../hooks/useServiceLauncher';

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

  const sidebar = (
    <AppSidebar
      homeUrl={homeUrl}
      services={filteredServices}
      healthById={healthById}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      disabled={isLaunching}
      launchingId={launchingId}
      onLaunch={(id) => void handleLaunch(id)}
    />
  );

  let main: ReactNode;
  if (metricsStatus === 'loading' && !snapshot) {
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
    <ShellLayout sidebar={sidebar} {...shellProps}>
      <div className="launcher" aria-busy={isLaunching}>
        {error ? <ErrorState message={error} /> : null}
        {main}
      </div>
    </ShellLayout>
  );
}
