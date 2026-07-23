import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { HarbourService } from '@/domain/entities/harbour-service';
import { AppWidget } from '@/presentation/components/AppWidget';

const notes: HarbourService = {
  id: 'notes',
  name: 'Notes',
  url: 'https://notes.harbour.local',
  description: 'Family notes',
  category: 'Knowledge',
  requiredScopes: [],
};

describe('AppWidget', () => {
  it('renders a channel panel and launches on click', () => {
    const onLaunch = vi.fn();
    render(
      <AppWidget service={notes} health="online" onLaunch={onLaunch} />,
    );

    const button = screen.getByRole('button', { name: /open notes/i });
    expect(button).toHaveClass('app-tile');
    fireEvent.click(button);
    expect(onLaunch).toHaveBeenCalledWith('notes');
  });

  it('marks launching state on the panel', () => {
    render(
      <AppWidget
        service={notes}
        health="online"
        launching
        onLaunch={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: /open notes/i })).toHaveClass(
      'app-tile--launching',
    );
    expect(screen.getByText(/opening/i)).toBeInTheDocument();
  });
});
