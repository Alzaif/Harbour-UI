import type { PlatformMetricsSnapshot } from '../../domain/value-objects/platform-metrics';
import { formatBytes } from '../utils/format-bytes';
import { MetricStatCard } from './MetricStatCard';
import { ServiceUtilizationTable } from './ServiceUtilizationTable';
import { StorageUsageChart } from './StorageUsageChart';
import { UtilizationTrendChart } from './UtilizationTrendChart';

export interface PlatformDashboardProps {
  readonly snapshot: PlatformMetricsSnapshot;
  readonly onlineServiceCount: number;
  readonly totalServiceCount: number;
}

export function PlatformDashboard({
  snapshot,
  onlineServiceCount,
  totalServiceCount,
}: PlatformDashboardProps) {
  const storagePct =
    snapshot.storage.totalCapacityBytes > 0
      ? (snapshot.storage.totalUsedBytes / snapshot.storage.totalCapacityBytes) * 100
      : 0;

  const avgCpu =
    snapshot.services.length > 0
      ? snapshot.services.reduce((sum, s) => sum + s.cpuPercent, 0) /
        snapshot.services.length
      : 0;

  const collected = new Date(snapshot.collectedAt).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="platform-dashboard">
      <header className="platform-dashboard__header">
        <div>
          <h1 className="platform-dashboard__title">Overview</h1>
          <p className="platform-dashboard__subtitle">
            Stack health and resource usage across your Harbour containers.
          </p>
        </div>
        <p className="platform-dashboard__updated">Updated {collected}</p>
      </header>

      <div className="platform-dashboard__stats">
        <MetricStatCard
          label="Running containers"
          value={`${snapshot.runningContainers} / ${snapshot.totalContainers}`}
          hint="Active workloads on this host"
        />
        <MetricStatCard
          label="Storage used"
          value={formatBytes(snapshot.storage.totalUsedBytes)}
          hint={`${storagePct.toFixed(0)}% of ${formatBytes(snapshot.storage.totalCapacityBytes)}`}
          tone={storagePct > 85 ? 'warning' : 'default'}
        />
        <MetricStatCard
          label="Average CPU"
          value={`${avgCpu.toFixed(1)}%`}
          hint="Across registered services"
        />
        <MetricStatCard
          label="Services online"
          value={`${onlineServiceCount} / ${totalServiceCount}`}
          hint="Health probe via /health"
          tone={
            totalServiceCount > 0 && onlineServiceCount === totalServiceCount
              ? 'success'
              : 'default'
          }
        />
      </div>

      <div className="platform-dashboard__charts">
        <StorageUsageChart
          volumes={snapshot.storage.volumes}
          totalUsedBytes={snapshot.storage.totalUsedBytes}
          totalCapacityBytes={snapshot.storage.totalCapacityBytes}
        />
        <UtilizationTrendChart samples={snapshot.utilizationHistory} />
      </div>

      <ServiceUtilizationTable services={snapshot.services} />
    </div>
  );
}
