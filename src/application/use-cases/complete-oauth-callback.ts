import { clearOAuthState, readOAuthState } from '../../shared/oauth-state';

export class OAuthCallbackError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OAuthCallbackError';
  }
}

/** Validates OAuth state after Portcullis redirects back to the shell. */
export function completeOAuthCallback(stateFromQuery: string | null): void {
  if (!stateFromQuery) {
    throw new OAuthCallbackError('Missing state parameter');
  }

  const expected = readOAuthState();
  if (!expected || expected !== stateFromQuery) {
    throw new OAuthCallbackError('Invalid or expired login state');
  }

  clearOAuthState();
}
