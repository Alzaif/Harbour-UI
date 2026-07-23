import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ShellLayout } from '@/presentation/components/ShellLayout';

const layoutProps = {
  onOpenTheme: vi.fn(),
  homeUrl: 'http://localhost:5173',
  searchQuery: '',
  onSearchChange: vi.fn(),
};

describe('ShellLayout', () => {
  it('shows Sign in when unauthenticated', () => {
    render(
      <ShellLayout
        {...layoutProps}
        displayName={null}
        email={null}
        sessionStatus="ready"
        sessionError={null}
        onSignIn={vi.fn()}
      >
        <p>Content</p>
      </ShellLayout>,
    );

    expect(screen.getByRole('link', { name: /harbour/i })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /filter apps/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('shows user identity and Sign out when authenticated', () => {
    const onSignOut = vi.fn();
    render(
      <ShellLayout
        {...layoutProps}
        displayName="Alice"
        email="alice@harbour.local"
        sessionStatus="ready"
        sessionError={null}
        onSignOut={onSignOut}
      >
        <p>Content</p>
      </ShellLayout>,
    );

    expect(screen.getByLabelText(/signed in user/i)).toHaveTextContent('Alice');
    expect(screen.getByLabelText(/email/i)).toHaveTextContent('alice@harbour.local');
    fireEvent.click(screen.getByRole('button', { name: /sign out/i }));
    expect(onSignOut).toHaveBeenCalledOnce();
  });

  it('shows loading indicator while session loads', () => {
    render(
      <ShellLayout
        {...layoutProps}
        displayName={null}
        email={null}
        sessionStatus="loading"
        sessionError={null}
      >
        <p>Content</p>
      </ShellLayout>,
    );

    expect(screen.getByText('…')).toBeInTheDocument();
  });
});
