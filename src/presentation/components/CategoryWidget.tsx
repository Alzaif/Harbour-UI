import { useState } from 'react';
import type { HarbourService } from '../../domain/entities/harbour-service';
import type { ServiceHealthUiStatus } from '../hooks/useServiceHealth';
import { AppWidget } from './AppWidget';

export interface CategoryWidgetProps {
  readonly category: string;
  readonly services: readonly HarbourService[];
  readonly healthById: Readonly<Record<string, ServiceHealthUiStatus>>;
  readonly disabled?: boolean;
  readonly launchingId: string | null;
  readonly onLaunch: (serviceId: string) => void;
}

export function CategoryWidget({
  category,
  services,
  healthById,
  disabled = false,
  launchingId,
  onLaunch,
}: CategoryWidgetProps) {
  const [collapsed, setCollapsed] = useState(false);
  const headingId = `category-${category.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <section className="category-panel" aria-labelledby={headingId}>
      <header className="category-panel__header">
        <button
          type="button"
          className="category-panel__toggle"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-controls={`${headingId}-grid`}
        >
          <span className="category-panel__chevron" aria-hidden>
            {collapsed ? '▸' : '▾'}
          </span>
          <h2 className="category-panel__title" id={headingId}>
            {category}
          </h2>
        </button>
        <span className="category-panel__count">{services.length}</span>
      </header>
      {!collapsed ? (
        <ul className="category-panel__grid" id={`${headingId}-grid`}>
          {services.map((service, index) => (
            <li
              key={service.id}
              className="category-panel__cell"
              style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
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
        </ul>
      ) : null}
    </section>
  );
}
