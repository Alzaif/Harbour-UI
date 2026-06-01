import { useMemo } from 'react';
import type { HarbourService } from '../../domain/entities/harbour-service';
import { groupServicesByCategory } from '../../shared/group-services-by-category';
import type { ServiceHealthUiStatus } from '../hooks/useServiceHealth';
import { ServiceIcon } from './ServiceIcon';
import { ServiceStatusLed } from './ServiceStatusLed';

export interface AppSidebarProps {
  readonly homeUrl: string;
  readonly services: readonly HarbourService[];
  readonly healthById: Readonly<Record<string, ServiceHealthUiStatus>>;
  readonly searchQuery: string;
  readonly onSearchChange: (query: string) => void;
  readonly disabled?: boolean;
  readonly launchingId: string | null;
  readonly onLaunch: (serviceId: string) => void;
}

export function AppSidebar({
  homeUrl,
  services,
  healthById,
  searchQuery,
  onSearchChange,
  disabled = false,
  launchingId,
  onLaunch,
}: AppSidebarProps) {
  const groups = useMemo(() => groupServicesByCategory(services), [services]);

  return (
    <aside className="app-sidebar" role="complementary" aria-label="Applications">
      <a href={homeUrl} className="app-sidebar__brand">
        <span className="app-sidebar__brand-mark" aria-hidden />
        Harbour
      </a>

      <label className="app-sidebar__search">
        <span className="app-sidebar__search-label">Filter apps</span>
        <input
          type="search"
          className="app-sidebar__search-input"
          placeholder="Search apps…"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Filter apps"
        />
      </label>

      <nav className="app-sidebar__nav">
        <span className="app-sidebar__nav-item app-sidebar__nav-item--active">
          Overview
        </span>
      </nav>

      <div className="app-sidebar__apps">
        {groups.length === 0 ? (
          <p className="app-sidebar__empty">No apps match your search.</p>
        ) : (
          groups.map((group) => (
            <section key={group.category} className="app-sidebar__group">
              <h2 className="app-sidebar__group-title">{group.category}</h2>
              <ul className="app-sidebar__list">
                {group.services.map((service) => {
                  const busy = disabled || launchingId === service.id;
                  return (
                    <li key={service.id}>
                      <button
                        type="button"
                        className="app-sidebar__item"
                        onClick={() => onLaunch(service.id)}
                        disabled={busy}
                        title={service.description}
                        aria-label={`Open ${service.name}`}
                      >
                        <span className="app-sidebar__icon">
                          <ServiceIcon service={service} />
                        </span>
                        <span className="app-sidebar__item-name">{service.name}</span>
                        <ServiceStatusLed
                          status={healthById[service.id] ?? 'checking'}
                          serviceName={service.name}
                          decorative
                        />
                        {launchingId === service.id ? (
                          <span className="app-sidebar__item-busy">…</span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </div>
    </aside>
  );
}
