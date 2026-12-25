import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HeroTerminal } from './HeroTerminal';

describe('HeroTerminal', () => {
  it('updates status and budget when the user allows or denies the leash prompt', () => {
    render(<HeroTerminal />);

    expect(screen.getByText('working')).toBeInTheDocument();
    expect(screen.getByText('spent $0.02 of $1.00')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Allow once' }));
    expect(screen.getByText('done')).toBeInTheDocument();
    expect(screen.getByText('spent $0.04 of $1.00')).toBeInTheDocument();
    expect(screen.getByText(/Hachi is resting/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Deny' }));
    expect(screen.getByText('blocked')).toBeInTheDocument();
    expect(screen.getByText(/Hachi is blocked and needs you/i)).toBeInTheDocument();
  });
});
