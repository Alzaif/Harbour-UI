import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { HarbourService } from '@/domain/entities/harbour-service';
import { AppWidgetDashboard } from '@/presentation/components/AppWidgetDashboard';

const notes: HarbourService = {
  id: 'notes',
  name: 'Notes',
  url: 'https://notes.harbour.local',
  description: 'Family notes',
  category: 'Knowledge',
  requiredScopes: [],
};

describe('AppWidgetDashboard', () => {
  it('renders app channels and empty slots to fill the menu grid', () => {
    const onLaunch = vi.fn();
    const { container } = render(
      <AppWidgetDashboard
        services={[notes]}
        healthById={{ notes: 'online' }}
        launchingId={null}
        onLaunch={onLaunch}
      />,
    );

    expect(screen.getByRole('button', { name: /open notes/i })).toBeInTheDocument();
    expect(container.querySelectorAll('.channel-empty')).toHaveLength(11);
  });
});
