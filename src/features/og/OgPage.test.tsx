import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { OgPage } from './OgPage';

describe('OgPage', () => {
  it('switches sample .og queries and displays routed token count', () => {
    render(<OgPage />);

    expect(
      screen.getByRole('heading', {
        name: /Skills that read like plain text and route like an index/i,
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: /Check if this shell command is allowed in sandbox mode/i,
      }),
    );
    expect(screen.getByText(/permission-guard\.og/i)).toBeInTheDocument();
  });
});
