import { afterEach, describe, expect, it } from 'vitest';
import {
  completeOAuthCallback,
  OAuthCallbackError,
} from '@/application/use-cases/complete-oauth-callback';
import {
  clearOAuthState,
  OAUTH_STATE_STORAGE_KEY,
  storeOAuthState,
} from '@/shared/oauth-state';

describe('completeOAuthCallback', () => {
  afterEach(() => {
    clearOAuthState();
  });

  it('clears stored state when query state matches', () => {
    storeOAuthState('expected-state');
    completeOAuthCallback('expected-state');
    expect(sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY)).toBeNull();
  });

  it('throws when state is missing', () => {
    expect(() => completeOAuthCallback(null)).toThrow(OAuthCallbackError);
  });

  it('throws when state does not match', () => {
    storeOAuthState('expected-state');
    expect(() => completeOAuthCallback('wrong-state')).toThrow(OAuthCallbackError);
  });
});
