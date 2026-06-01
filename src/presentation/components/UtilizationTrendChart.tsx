import type { UtilizationSample } from '../../domain/value-objects/platform-metrics';

export interface UtilizationTrendChartProps {
  readonly samples: readonly UtilizationSample[];
}

const WIDTH = 480;
const HEIGHT = 160;
const PAD = { top: 12, right: 12, bottom: 28, left: 36 };

function buildPath(
  samples: readonly UtilizationSample[],
  key: 'cpuPercent' | 'memoryPercent',
): string {
  if (samples.length === 0) return '';

  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const maxY = 100;

  return samples
    .map((sample, index) => {
      const x = PAD.left + (index / Math.max(samples.length - 1, 1)) * innerW;
      const y = PAD.top + innerH - (sample[key] / maxY) * innerH;
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function UtilizationTrendChart({ samples }: UtilizationTrendChartProps) {
  const cpuPath = buildPath(samples, 'cpuPercent');
  const memPath = buildPath(samples, 'memoryPercent');
  const latest = samples[samples.length - 1];

  return (
    <section className="chart-panel" aria-label="Cluster utilization trend">
      <header className="chart-panel__header">
        <h2 className="chart-panel__title">Utilisation (last hour)</h2>
        {latest ? (
          <p className="chart-panel__subtitle">
            CPU {latest.cpuPercent}% · Memory {latest.memoryPercent}%
          </p>
        ) : null}
      </header>
      <svg
        className="trend-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="CPU and memory utilisation over the last hour"
      >
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = PAD.top + (HEIGHT - PAD.top - PAD.bottom) * (1 - tick / 100);
          return (
            <g key={tick}>
              <line
                x1={PAD.left}
                x2={WIDTH - PAD.right}
                y1={y}
                y2={y}
                className="trend-chart__grid"
              />
              <text x={PAD.left - 6} y={y + 4} className="trend-chart__tick" textAnchor="end">
                {tick}
              </text>
            </g>
          );
        })}
        <path d={cpuPath} className="trend-chart__line trend-chart__line--cpu" fill="none" />
        <path d={memPath} className="trend-chart__line trend-chart__line--mem" fill="none" />
      </svg>
      <ul className="trend-chart__legend">
        <li>
          <span className="trend-chart__swatch trend-chart__swatch--cpu" aria-hidden />
          CPU
        </li>
        <li>
          <span className="trend-chart__swatch trend-chart__swatch--mem" aria-hidden />
          Memory
        </li>
      </ul>
    </section>
  );
}
