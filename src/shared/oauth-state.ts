export const OAUTH_STATE_STORAGE_KEY = 'harbour_oauth_state';

export function generateOAuthState(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function storeOAuthState(state: string): void {
  sessionStorage.setItem(OAUTH_STATE_STORAGE_KEY, state);
}

export function readOAuthState(): string | null {
  return sessionStorage.getItem(OAUTH_STATE_STORAGE_KEY);
}

export function clearOAuthState(): void {
  sessionStorage.removeItem(OAUTH_STATE_STORAGE_KEY);
}
