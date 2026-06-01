import { useEffect, useState } from 'react';
import { useHarbourDependencies } from '../../bootstrap/harbour-context';
import { OAuthCallbackError } from '../../application/use-cases/complete-oauth-callback';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';

export function OAuthCallbackPage() {
  const { completeOAuthCallback } = useHarbourDependencies();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const state = params.get('state');

    try {
      completeOAuthCallback(state);
      window.location.replace('/');
    } catch (e) {
      const message =
        e instanceof OAuthCallbackError
          ? e.message
          : e instanceof Error
            ? e.message
            : 'Sign-in failed';
      setError(message);
    }
  }, [completeOAuthCallback]);

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          window.location.assign('/');
        }}
        retryLabel="Back to Harbour"
      />
    );
  }

  return <LoadingState message="Completing sign-in…" />;
}
