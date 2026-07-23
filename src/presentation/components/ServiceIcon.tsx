import type React from 'react';
import type { HarbourService } from '../../domain/entities/harbour-service';

const ICONS: Record<string, () => React.ReactElement> = {
  notes: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M6 4h12v2H6V4zm0 4h12v2H6V8zm0 4h8v2H6v-2zm0 4h10v2H6v-2z"
        fill="currentColor"
      />
    </svg>
  ),
  docs: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M6 3h9l3 3v15H6V3zm8 0v3h3M8 11h8v2H8v-2zm0 4h8v2H8v-2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  ),
  tasks: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M5 7h14v2H5V7zm0 4h14v2H5v-2zm0 4h10v2H5v-2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M17 15l2 2 4-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  board: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M4 5h16v10H7l-3 3V5zm2 2v6.17L8.17 11H18V7H6z"
        fill="currentColor"
      />
    </svg>
  ),
  gym: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M6 14v-4M10 10v8M14 8v10M18 6v12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  ),
  warehouse: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M4 6h16v12H4V6zm2 2v8h12V8H6zm2 2h8v4H8v-4z"
        fill="currentColor"
      />
    </svg>
  ),
  recipes: () => (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        d="M8 4v4M12 3v5M16 4v4M6 12c0-2 2.5-3 6-3s6 1 6 3-2.5 3-6 3-6-1-6-3z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
};

function DefaultIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect x="5" y="5" width="14" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function ServiceIcon({ service }: { readonly service: HarbourService }) {
  const Icon = ICONS[service.id] ?? DefaultIcon;
  return (
    <span className="service-icon" aria-hidden>
      <Icon />
    </span>
  );
}
