import { createServiceLauncherFacade } from '../application/services/service-launcher.facade';
import type { ServiceLauncherPort } from '../application/ports/service-launcher.port';
import type { SessionPort } from '../application/ports/session.port';
import type { PlatformMetricsPort } from '../domain/ports/platform-metrics.port';
import type { ServiceHealthPort } from '../domain/ports/service-health.port';
import { HttpPlatformMetricsAdapter } from '../infrastructure/adapters/http-platform-metrics.adapter';
import { SimulatedPlatformMetricsAdapter } from '../infrastructure/adapters/simulated-platform-metrics.adapter';
import { completeOAuthCallback } from '../application/use-cases/complete-oauth-callback';
import { HttpServiceHealthProbe } from '../infrastructure/adapters/http-service-health.probe';
import { JsonFileServiceRegistry } from '../infrastructure/adapters/json-file-service-registry';
import { PortcullisSessionAdapter } from '../infrastructure/adapters/portcullis-session.adapter';
import { StubSessionAdapter } from '../infrastructure/adapters/stub-session.adapter';
import { InMemoryMessageBus } from '../infrastructure/messaging/in-memory-message-bus';

export interface HarbourDependencies {
  readonly serviceLauncher: ServiceLauncherPort;
  readonly serviceHealth: ServiceHealthPort;
  readonly platformMetrics: PlatformMetricsPort;
  readonly session: SessionPort;
  readonly completeOAuthCallback: (stateFromQuery: string | null) => void;
}

export interface CreateHarbourDependenciesOptions {
  readonly registryUrl?: string;
  readonly session?: SessionPort;
  readonly serviceHealth?: ServiceHealthPort;
  readonly platformMetrics?: PlatformMetricsPort;
}

function useStubSession(): boolean {
  const flag = import.meta.env.VITE_OIDC_USE_STUB?.trim().toLowerCase();
  if (flag === 'true' || flag === '1') {
    return true;
  }
  const issuer = import.meta.env.VITE_OIDC_ISSUER?.trim();
  const clientId = import.meta.env.VITE_OIDC_CLIENT_ID?.trim();
  return !issuer || !clientId;
}

function createPlatformMetricsPort(): PlatformMetricsPort {
  const useSimulatedOnly =
    import.meta.env.VITE_STACK_METRICS_SIMULATED?.trim().toLowerCase() === 'true' ||
    import.meta.env.VITE_STACK_METRICS_SIMULATED?.trim() === '1';

  const simulated = new SimulatedPlatformMetricsAdapter();
  if (useSimulatedOnly) {
    return simulated;
  }

  const stackUrl =
    import.meta.env.VITE_STACK_METRICS_URL?.trim() || '/api/stack';

  return new HttpPlatformMetricsAdapter({
    stackUrl,
    fallback: simulated,
  });
}

function createSessionPort(): SessionPort {
  if (useStubSession()) {
    return new StubSessionAdapter();
  }

  const issuer = import.meta.env.VITE_OIDC_ISSUER!.trim();
  const clientId = import.meta.env.VITE_OIDC_CLIENT_ID!.trim();
  const redirectUri =
    typeof window !== 'undefined'
      ? `${window.location.origin}/oauth/callback`
      : 'http://localhost:5173/oauth/callback';

  return new PortcullisSessionAdapter({ issuer, clientId, redirectUri });
}

export function createHarbourDependencies(
  options: CreateHarbourDependenciesOptions = {},
): HarbourDependencies {
  const registry = new JsonFileServiceRegistry({
    registryUrl: options.registryUrl,
  });
  const messageBus = new InMemoryMessageBus();
  const serviceLauncher = createServiceLauncherFacade(registry, messageBus);
  const session = options.session ?? createSessionPort();
  const serviceHealth = options.serviceHealth ?? new HttpServiceHealthProbe();
  const platformMetrics = options.platformMetrics ?? createPlatformMetricsPort();

  return {
    serviceLauncher,
    serviceHealth,
    platformMetrics,
    session,
    completeOAuthCallback,
  };
}
