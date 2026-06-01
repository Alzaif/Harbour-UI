import type { ServiceUtilization } from '../../domain/value-objects/platform-metrics';
import { formatPercent } from '../utils/format-bytes';

export interface ServiceUtilizationTableProps {
  readonly services: readonly ServiceUtilization[];
}

function statusLabel(status: ServiceUtilization['status']): string {
  switch (status) {
    case 'running':
      return 'Running';
    case 'stopped':
      return 'Stopped';
    case 'unhealthy':
      return 'Unhealthy';
  }
}

export function ServiceUtilizationTable({ services }: ServiceUtilizationTableProps) {
  if (services.length === 0) {
    return (
      <section className="chart-panel" aria-label="Service utilisation">
        <header className="chart-panel__header">
          <h2 className="chart-panel__title">Services</h2>
        </header>
        <p className="chart-panel__empty">No services registered.</p>
      </section>
    );
  }

  return (
    <section className="chart-panel" aria-label="Service utilisation">
      <header className="chart-panel__header">
        <h2 className="chart-panel__title">Services</h2>
        <p className="chart-panel__subtitle">Per-container CPU and memory</p>
      </header>
      <div className="util-table-wrap">
        <table className="util-table">
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">Status</th>
              <th scope="col">CPU</th>
              <th scope="col">Memory</th>
            </tr>
          </thead>
          <tbody>
            {services.map((row) => {
              const memPct =
                row.memoryLimitMb > 0
                  ? (row.memoryMb / row.memoryLimitMb) * 100
                  : 0;
              return (
                <tr key={row.serviceId}>
                  <td className="util-table__name">{row.serviceName}</td>
                  <td>
                    <span
                      className={`util-table__status util-table__status--${row.status}`}
                    >
                      {statusLabel(row.status)}
                    </span>
                  </td>
                  <td>
                    <div className="util-table__bar-cell">
                      <span className="util-table__bar" aria-hidden>
                        <span
                          className="util-table__bar-fill util-table__bar-fill--cpu"
                          style={{ width: `${Math.min(100, row.cpuPercent)}%` }}
                        />
                      </span>
                      <span>{formatPercent(row.cpuPercent)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="util-table__bar-cell">
                      <span className="util-table__bar" aria-hidden>
                        <span
                          className="util-table__bar-fill util-table__bar-fill--mem"
                          style={{ width: `${Math.min(100, memPct)}%` }}
                        />
                      </span>
                      <span>
                        {row.memoryMb} / {row.memoryLimitMb} MB
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
