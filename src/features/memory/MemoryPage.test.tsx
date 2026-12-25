import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryPage } from './MemoryPage';

describe('MemoryPage', () => {
  it('renders the memory headline and legibility cards', () => {
    render(<MemoryPage />);

    expect(
      screen.getByRole('heading', {
        name: /Memory stored in plain-text files you can read and edit/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Editable .og facts')).toBeInTheDocument();
    expect(screen.getByText('Nightly gardener and quarantine queue')).toBeInTheDocument();
  });
});
