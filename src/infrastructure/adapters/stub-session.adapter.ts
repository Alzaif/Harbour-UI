import type { Session, SessionPort } from '../../application/ports/session.port';

/** Dev stub when Portcullis is not configured. */
export class StubSessionAdapter implements SessionPort {
  async getSession(): Promise<Session | null> {
    return {
      userId: 'dev-user',
      displayName: 'Harbour User',
      email: 'dev@harbour.local',
      scopes: ['openid', 'profile', 'email', 'app:notes', 'app:tasks', 'app:recipes'],
    };
  }

  login(): void {
    // No-op in stub mode
  }

  async logout(): Promise<void> {
    // No-op in stub mode
  }
}
