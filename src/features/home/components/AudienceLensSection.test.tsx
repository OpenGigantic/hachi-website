import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AudienceLensSection } from './AudienceLensSection';

describe('AudienceLensSection', () => {
  it('switches messaging between everyday users, managers, and engineers', () => {
    render(<AudienceLensSection />);

    expect(screen.getByText(/Handle email, calendar, and notes/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'For managers' }));
    expect(screen.getByText(/Hard spending caps per turn, session, and day/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'For engineers' }));
    expect(
      screen.getByText(/98\.5% fewer prompt tokens via 30-token index routing/i),
    ).toBeInTheDocument();
  });
});
