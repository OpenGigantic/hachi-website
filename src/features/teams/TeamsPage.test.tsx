import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TeamsPage } from './TeamsPage';

describe('TeamsPage', () => {
  it('renders plain-English workflows and updates tier behavior when selected', () => {
    render(<TeamsPage />);

    expect(
      screen.getByRole('heading', {
        name: /Give your work an assistant without giving up control/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'guided' }));
    expect(screen.getByText(/Balanced tier for daily operations/i)).toBeInTheDocument();
  });
});
