export interface Session {
  readonly userId: string;
  readonly displayName: string;
  readonly email?: string;
  readonly scopes: readonly string[];
}

/** Inbound port for auth-aware UI state (Portcullis session cookie + userinfo). */
export interface SessionPort {
  getSession(): Promise<Session | null>;
  login(): void;
  logout(): Promise<void>;
}
