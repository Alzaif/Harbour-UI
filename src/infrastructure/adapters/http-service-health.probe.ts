import type {
  ServiceHealthPort,
  ServiceReachability,
} from '../../domain/ports/service-health.port';

const DEFAULT_TIMEOUT_MS = 5_000;

function healthUrlFor(serviceUrl: string): string {
  const base = serviceUrl.endsWith('/') ? serviceUrl : `${serviceUrl}/`;
  return new URL('health', base).href;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

async function probeReachableOpaque(
  healthUrl: string,
  timeoutMs: number,
): Promise<boolean> {
  try {
    await fetchWithTimeout(
      healthUrl,
      { method: 'GET', mode: 'no-cors', credentials: 'omit' },
      timeoutMs,
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Probes `GET {serviceUrl}/health` (path-prefixed when apps share the shell host).
 *
 * Satellite hosts sit behind Traefik ForwardAuth, so unauthenticated probes often
 * receive 401/403 even when the container is healthy. We send session cookies first
 * (`.harbour.local`), then fall back to an opaque `no-cors` request when CORS blocks
 * reading the response or auth returns a non-OK status without throwing.
 */
export class HttpServiceHealthProbe implements ServiceHealthPort {
  constructor(private readonly timeoutMs = DEFAULT_TIMEOUT_MS) {}

  async checkHealth(serviceUrl: string): Promise<ServiceReachability> {
    const healthUrl = healthUrlFor(serviceUrl);

    const corsAttempts: RequestInit[] = [
      { method: 'GET', credentials: 'include' },
      { method: 'GET', credentials: 'omit' },
    ];

    for (const init of corsAttempts) {
      try {
        const response = await fetchWithTimeout(healthUrl, init, this.timeoutMs);
        if (response.ok) {
          return 'online';
        }
      } catch {
        // CORS or network error — try next strategy.
      }
    }

    return (await probeReachableOpaque(healthUrl, this.timeoutMs)) ? 'online' : 'offline';
  }
}
