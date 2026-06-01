import type { StorageVolume } from '../../domain/value-objects/platform-metrics';
import { formatBytes } from '../utils/format-bytes';

export interface StorageUsageChartProps {
  readonly volumes: readonly StorageVolume[];
  readonly totalUsedBytes: number;
  readonly totalCapacityBytes: number;
}

export function StorageUsageChart({
  volumes,
  totalUsedBytes,
  totalCapacityBytes,
}: StorageUsageChartProps) {
  const usedPercent =
    totalCapacityBytes > 0
      ? Math.min(100, (totalUsedBytes / totalCapacityBytes) * 100)
      : 0;

  return (
    <section className="chart-panel" aria-label="Storage usage">
      <header className="chart-panel__header">
        <h2 className="chart-panel__title">Storage</h2>
        <p className="chart-panel__subtitle">
          {formatBytes(totalUsedBytes)} of {formatBytes(totalCapacityBytes)} used (
          {usedPercent.toFixed(0)}%)
        </p>
      </header>
      <div className="storage-chart">
        <div
          className="storage-chart__bar"
          role="img"
          aria-label={`${usedPercent.toFixed(0)} percent of total capacity used`}
        >
          <div
            className="storage-chart__fill"
            style={{ width: `${usedPercent}%` }}
          />
        </div>
        <ul className="storage-chart__legend">
          {volumes.map((volume) => {
            const pct =
              volume.totalBytes > 0
                ? (volume.usedBytes / volume.totalBytes) * 100
                : 0;
            return (
              <li key={volume.name} className="storage-chart__row">
                <span className="storage-chart__name">{volume.name}</span>
                <span className="storage-chart__meter" aria-hidden>
                  <span
                    className="storage-chart__meter-fill"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </span>
                <span className="storage-chart__stats">
                  {formatBytes(volume.usedBytes)} / {formatBytes(volume.totalBytes)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
