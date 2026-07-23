import type { HarbourService } from '../../domain/entities/harbour-service';
import type { ServiceHealthUiStatus } from '../hooks/useServiceHealth';
import { AppWidget } from './AppWidget';

const CHANNEL_SLOTS = 12;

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
  const emptyCount = Math.max(0, CHANNEL_SLOTS - services.length);

  return (
    <div className="widget-dashboard" role="region" aria-label="Applications">
      <ul className="channel-grid">
        {services.map((service, index) => (
          <li
            key={service.id}
            className="channel-grid__cell"
            style={{ animationDelay: `${Math.min(index, 11) * 35}ms` }}
          >
            <AppWidget
              service={service}
              health={healthById[service.id] ?? 'checking'}
              disabled={disabled}
              launching={launchingId === service.id}
              onLaunch={onLaunch}
            />
          </li>
        ))}
        {Array.from({ length: emptyCount }, (_, i) => (
          <li
            key={`empty-${i}`}
            className="channel-grid__cell"
            style={{ animationDelay: `${Math.min(services.length + i, 11) * 35}ms` }}
            aria-hidden
          >
            <div className="channel-empty">
              <span className="channel-empty__mark">H</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
