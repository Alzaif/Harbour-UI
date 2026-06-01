import { useEffect, useState, type ReactNode } from 'react';

export interface ShellLayoutProps {
  readonly children: ReactNode;
  readonly sidebar: ReactNode;
  readonly displayName: string | null;
  readonly email: string | null;
  readonly sessionStatus: 'loading' | 'ready' | 'error';
  readonly sessionError: string | null;
  readonly onOpenTheme: () => void;
  readonly onSignIn?: () => void;
  readonly onSignOut?: () => void;
  readonly signOutPending?: boolean;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function ShellLayout({
  children,
  sidebar,
  displayName,
  email,
  sessionStatus,
  sessionError,
  onOpenTheme,
  onSignIn,
  onSignOut,
  signOutPending = false,
}: ShellLayoutProps) {
  const [clock, setClock] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="shell shell--saas">
      {sidebar}
      <div className="shell__workspace">
        <header className="shell__topbar">
          <div className="shell__topbar-spacer" aria-hidden />
          <div className="shell__topbar-actions">
            <button
              type="button"
              className="shell__theme-btn harbour-btn harbour-btn--ghost harbour-btn--sm"
              onClick={onOpenTheme}
              aria-label="Open theme configurator"
            >
              <span className="shell__theme-icon" aria-hidden>
                ◐
              </span>
              Theme
            </button>
            {sessionStatus === 'loading' ? (
              <span className="shell__session shell__session--loading" aria-live="polite">
                …
              </span>
            ) : sessionStatus === 'error' ? (
              <span className="shell__session shell__session--error" role="alert">
                {sessionError ?? 'Session error'}
              </span>
            ) : displayName ? (
              <div className="shell__identity">
                <span className="shell__user" aria-label="Signed in user">
                  {displayName}
                </span>
                {email ? (
                  <span className="shell__email" aria-label="Email">
                    {email}
                  </span>
                ) : null}
                {onSignOut ? (
                  <button
                    type="button"
                    className="harbour-btn harbour-btn--ghost harbour-btn--sm"
                    onClick={() => void onSignOut()}
                    disabled={signOutPending}
                  >
                    {signOutPending ? 'Signing out…' : 'Sign out'}
                  </button>
                ) : null}
              </div>
            ) : onSignIn ? (
              <button
                type="button"
                className="harbour-btn harbour-btn--primary harbour-btn--sm"
                onClick={onSignIn}
              >
                Sign in
              </button>
            ) : null}
            <time className="shell__clock" dateTime={new Date().toISOString()}>
              {clock}
            </time>
          </div>
        </header>
        <main className="shell__main">{children}</main>
      </div>
    </div>
  );
}
