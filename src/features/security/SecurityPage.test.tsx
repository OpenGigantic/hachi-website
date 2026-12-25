import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SecurityPage } from './SecurityPage';

describe('SecurityPage', () => {
  it('renders the security headline and runtime controls table', () => {
    render(<SecurityPage />);

    expect(
      screen.getByRole('heading', {
        name: /Guardrails enforced in code, never left to the prompt/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Gateway auth')).toBeInTheDocument();
    expect(screen.getByText('Safe default')).toBeInTheDocument();
  });
});
