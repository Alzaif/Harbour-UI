import { useMemo } from 'react';
import type { HarbourService } from '../../domain/entities/harbour-service';
import { groupServicesByCategory } from '../../shared/group-services-by-category';
import type { ServiceHealthUiStatus } from '../hooks/useServiceHealth';
import { CategoryWidget } from './CategoryWidget';

export interface AppWidgetDashboardProps {
  readonly services: readonly HarbourService[];
  readonly healthById: Readonly<Record<string, ServiceHealthUiStatus>>;
  readonly disabled?: boolean;
  readonly launchingId: string | null;
  readonly onLaunch: (serviceId: string) => void;
}

export function AppWidgetDashboard({
  services,
  healthById,
  disabled = false,
  launchingId,
  onLaunch,
}: AppWidgetDashboardProps) {
  const groups = useMemo(() => groupServicesByCategory(services), [services]);

  return (
    <div className="widget-dashboard" role="region" aria-label="Applications">
      {groups.map((group) => (
        <CategoryWidget
          key={group.category}
          category={group.category}
          services={group.services}
          healthById={healthById}
          disabled={disabled}
          launchingId={launchingId}
          onLaunch={onLaunch}
        />
      ))}
    </div>
  );
}
