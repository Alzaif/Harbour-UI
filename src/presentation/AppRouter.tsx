import { App } from './App';
import { OAuthCallbackPage } from './pages/OAuthCallbackPage';

export function AppRouter() {
  if (window.location.pathname === '/oauth/callback') {
    return <OAuthCallbackPage />;
  }

  return <App />;
}
