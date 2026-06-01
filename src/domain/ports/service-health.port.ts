/** Reachability of a satellite service (typically via `/health`). */
export type ServiceReachability = 'online' | 'offline';

/** Outbound port for probing whether a registered service is up. */
export interface ServiceHealthPort {
  checkHealth(serviceUrl: string): Promise<ServiceReachability>;
}
