import type { HarbourService } from '../../domain/entities/harbour-service';
import type { ServiceHealthUiStatus } from '../hooks/useServiceHealth';
import { ServiceIcon } from './ServiceIcon';
import { ServiceStatusLed } from './ServiceStatusLed';

export interface AppWidgetProps {
  readonly service: HarbourService;
  readonly health: ServiceHealthUiStatus;
  readonly disabled?: boolean;
  readonly launching?: boolean;
  readonly onLaunch: (serviceId: string) => void;
}

export function AppWidget({
  service,
  health,
  disabled = false,
  launching = false,
  onLaunch,
}: AppWidgetProps) {
  const busy = disabled || launching;

  return (
    <button
      type="button"
      className={`app-tile${launching ? ' app-tile--launching' : ''}`}
      onClick={() => onLaunch(service.id)}
      disabled={busy}
      aria-label={`Open ${service.name}`}
      title={service.description}
    >
      <ServiceStatusLed
        status={health}
        serviceName={service.name}
        className="app-tile__status"
        decorative
      />
      <span className="app-tile__name">{service.name}</span>
      <span className="app-tile__icon">
        <ServiceIcon service={service} />
      </span>
      {launching ? <span className="app-tile__busy">Opening…</span> : null}
    </button>
  );
}
