import type { Session, SessionPort } from '../../application/ports/session.port';
import {
  clearOAuthState,
  generateOAuthState,
  storeOAuthState,
} from '../../shared/oauth-state';

export interface PortcullisSessionAdapterConfig {
  readonly issuer: string;
  readonly clientId: string;
  readonly redirectUri: string;
}

interface UserInfoResponse {
  readonly sub: string;
  readonly email: string;
  readonly name: string;
  readonly preferred_username: string;
  readonly scope?: string;
}

function parseScopes(scope: string | undefined): readonly string[] {
  if (!scope) return [];
  return scope.split(/\s+/).filter(Boolean);
}

function normalizeIssuer(issuer: string): string {
  return issuer.replace(/\/$/, '');
}

export class PortcullisSessionAdapter implements SessionPort {
  private readonly issuer: string;

  constructor(private readonly config: PortcullisSessionAdapterConfig) {
    this.issuer = normalizeIssuer(config.issuer);
  }

  async getSession(): Promise<Session | null> {
    const response = await fetch(`${this.issuer}/oauth/userinfo`, {
      credentials: 'include',
    });

    if (response.status === 401) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to load session (${response.status})`);
    }

    const body = (await response.json()) as UserInfoResponse;
    return {
      userId: body.sub,
      displayName: body.name,
      email: body.email,
      scopes: parseScopes(body.scope),
    };
  }

  login(): void {
    const state = generateOAuthState();
    storeOAuthState(state);

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      scope: 'openid profile email',
      state,
    });

    window.location.assign(`${this.issuer}/oauth/authorize?${params.toString()}`);
  }

  async logout(): Promise<void> {
    clearOAuthState();
    const response = await fetch(`${this.issuer}/oauth/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok && response.status !== 204) {
      throw new Error(`Failed to sign out (${response.status})`);
    }
  }
}
