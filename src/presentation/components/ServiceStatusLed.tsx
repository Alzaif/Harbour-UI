import type { ServiceHealthUiStatus } from '../hooks/useServiceHealth';

export interface ServiceStatusLedProps {
  readonly status: ServiceHealthUiStatus;
  readonly serviceName: string;
  readonly className?: string;
  /** When true, indicator is visual-only (status is conveyed elsewhere). */
  readonly decorative?: boolean;
}

const STATUS_LABEL: Record<ServiceHealthUiStatus, string> = {
  checking: 'Checking',
  online: 'Online',
  offline: 'Offline',
};

export function ServiceStatusLed({
  status,
  serviceName,
  className,
  decorative = false,
}: ServiceStatusLedProps) {
  const dotClass = `status-dot status-dot--${status}${className ? ` ${className}` : ''}`;
  return (
    <span
      className={dotClass}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : `${serviceName}: ${STATUS_LABEL[status]}`}
      title={STATUS_LABEL[status]}
    />
  );
}
