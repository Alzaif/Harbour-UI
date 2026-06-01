import { afterEach, describe, expect, it, vi } from 'vitest';
import { HttpServiceHealthProbe } from '@/infrastructure/adapters/http-service-health.probe';

describe('HttpServiceHealthProbe', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns online when health responds with ok', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true } as Response),
    );

    const probe = new HttpServiceHealthProbe();
    await expect(probe.checkHealth('https://notes.harbour.local:8443')).resolves.toBe(
      'online',
    );
    expect(fetch).toHaveBeenCalledWith(
      'https://notes.harbour.local:8443/health',
      expect.objectContaining({ method: 'GET', credentials: 'include' }),
    );
  });

  it('returns online when authenticated probe gets 401 but opaque fallback succeeds', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 401 } as Response)
      .mockResolvedValueOnce({ ok: false, status: 401 } as Response)
      .mockResolvedValueOnce({} as Response);
    vi.stubGlobal('fetch', fetchMock);

    const probe = new HttpServiceHealthProbe();
    await expect(probe.checkHealth('https://notes.harbour.local')).resolves.toBe('online');
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2]?.[1]).toMatchObject({ mode: 'no-cors' });
  });

  it('returns offline when all probes fail', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    const probe = new HttpServiceHealthProbe();
    await expect(probe.checkHealth('https://notes.harbour.local')).resolves.toBe('offline');
  });

  it('falls back to no-cors when the first CORS request throws', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce({} as Response);
    vi.stubGlobal('fetch', fetchMock);

    const probe = new HttpServiceHealthProbe();
    await expect(probe.checkHealth('https://notes.harbour.local')).resolves.toBe('online');
    expect(fetchMock.mock.calls[2]?.[1]).toMatchObject({ mode: 'no-cors' });
  });
});
