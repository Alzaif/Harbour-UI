import { afterEach, describe, expect, it, vi } from 'vitest';
import { PortcullisSessionAdapter } from '@/infrastructure/adapters/portcullis-session.adapter';
import { OAUTH_STATE_STORAGE_KEY } from '@/shared/oauth-state';

describe('PortcullisSessionAdapter', () => {
  const config = {
    issuer: 'http://localhost:5173',
    clientId: 'harbour-shell',
    redirectUri: 'http://localhost:5173/oauth/callback',
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it('returns null on 401 from userinfo', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ status: 401, ok: false }),
    );

    const adapter = new PortcullisSessionAdapter(config);
    await expect(adapter.getSession()).resolves.toBeNull();
  });

  it('maps userinfo JSON to session', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        json: async () => ({
          sub: 'user-alice',
          email: 'alice@harbour.local',
          name: 'Alice',
          preferred_username: 'alice@harbour.local',
          scope: 'openid profile email app:notes',
        }),
      }),
    );

    const adapter = new PortcullisSessionAdapter(config);
    await expect(adapter.getSession()).resolves.toEqual({
      userId: 'user-alice',
      displayName: 'Alice',
      email: 'alice@harbour.local',
      scopes: ['openid', 'profile', 'email', 'app:notes'],
    });
  });

  it('stores state and redirects on login', () => {
    const assign = vi.fn();
    vi.stubGlobal('window', {
      location: { assign },
    } as unknown as Window & typeof globalThis);

    const adapter = new PortcullisSessionAdapter(config);
    adapter.login();

    const stored = sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY);
    expect(stored).toBeTruthy();
    expect(assign).toHaveBeenCalledOnce();
    const url = assign.mock.calls[0]![0] as string;
    expect(url).toContain('/oauth/authorize');
    expect(url).toContain(`state=${stored}`);
  });

  it('posts to logout endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ status: 204, ok: true });
    vi.stubGlobal('fetch', fetchMock);

    const adapter = new PortcullisSessionAdapter(config);
    await adapter.logout();

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5173/oauth/logout',
      expect.objectContaining({ method: 'POST', credentials: 'include' }),
    );
  });
});
