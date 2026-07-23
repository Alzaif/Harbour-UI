import { useEffect, useState } from 'react';

export interface ChannelMenuFooterProps {
  readonly activeView: 'channels' | 'overview';
  readonly onOpenChannels: () => void;
  readonly onOpenOverview: () => void;
  readonly onOpenTheme: () => void;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'numeric',
    day: 'numeric',
  });
}

export function ChannelMenuFooter({
  activeView,
  onOpenChannels,
  onOpenOverview,
  onOpenTheme,
}: ChannelMenuFooterProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <footer className="channel-menu-footer">
      <div className="channel-menu-footer__curve" aria-hidden />
      <div className="channel-menu-footer__bar">
        <button
          type="button"
          className="channel-menu-footer__orb"
          onClick={onOpenTheme}
          aria-label="Open theme configurator"
          title="Theme"
        >
          <span aria-hidden>◐</span>
        </button>
        <div className="channel-menu-footer__clock">
          <time className="channel-menu-footer__time" dateTime={now.toISOString()}>
            {formatClock(now)}
          </time>
          <span className="channel-menu-footer__date">{formatDate(now)}</span>
        </div>
        {activeView === 'channels' ? (
          <button
            type="button"
            className="channel-menu-footer__orb"
            onClick={onOpenOverview}
            aria-label="Open overview"
            title="Overview"
          >
            <span aria-hidden>▣</span>
          </button>
        ) : (
          <button
            type="button"
            className="channel-menu-footer__orb"
            onClick={onOpenChannels}
            aria-label="Open channels"
            title="Channels"
          >
            <span aria-hidden>▦</span>
          </button>
        )}
      </div>
    </footer>
  );
}
