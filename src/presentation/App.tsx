import { useState } from 'react';
import { ThemeConfigurator } from './components/ThemeConfigurator';
import { useAuth } from './hooks/useAuth';
import { useHarbourHomeTheme } from './hooks/useHarbourHomeTheme';
import { LauncherPage } from './pages/LauncherPage';

/** Brand link always uses the current origin (correct port behind Traefik). */
const homeUrl = window.location.origin;

export function App() {
  const { session, status, error, login, logout } = useAuth();
  const [signOutPending, setSignOutPending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [themeOpen, setThemeOpen] = useState(false);
  const themeControl = useHarbourHomeTheme();

  const displayName = status === 'ready' && session ? session.displayName : null;
  const email = status === 'ready' && session ? (session.email ?? null) : null;

  const handleSignOut = async () => {
    setSignOutPending(true);
    try {
      await logout();
    } finally {
      setSignOutPending(false);
    }
  };

  return (
    <>
      <LauncherPage
        homeUrl={homeUrl}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        displayName={displayName}
        email={email}
        sessionStatus={status}
        sessionError={error}
        onOpenTheme={() => setThemeOpen(true)}
        onSignIn={status === 'ready' && !session ? login : undefined}
        onSignOut={session ? handleSignOut : undefined}
        signOutPending={signOutPending}
      />
      <ThemeConfigurator
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        themeControl={themeControl}
      />
    </>
  );
}
