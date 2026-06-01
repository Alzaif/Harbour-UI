/**
 * Integration event v1 — published when a user launches a service from the shell.
 * Stable contract for analytics, automation, or downstream services.
 */
export interface HarbourServiceLaunchedV1 {
  readonly schema: 'harbour.service-launched.v1';
  readonly occurredAt: string;
  readonly serviceId: string;
  readonly serviceName: string;
  readonly serviceUrl: string;
}
