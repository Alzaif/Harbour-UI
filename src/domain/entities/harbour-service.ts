/**
 * A satellite app or tool reachable through the Harbour gateway.
 */
export interface HarbourService {
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly description: string;
  /** Display grouping on the home dashboard (e.g. Productivity, Home). */
  readonly category: string;
  readonly requiredScopes: readonly string[];
}
