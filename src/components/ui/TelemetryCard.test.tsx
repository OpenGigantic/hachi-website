import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TelemetryCard } from './TelemetryCard';

describe('TelemetryCard', () => {
  it('renders telemetry index, tag, title, body, and footer', () => {
    render(
      <TelemetryCard
        index="01"
        tag="Policy"
        title="Code-enforced limits"
        footer="sandbox default"
        isFeatured
      >
        <p>Checks run before every tool call.</p>
      </TelemetryCard>,
    );

    expect(screen.getByText('01 //')).toBeInTheDocument();
    expect(screen.getByText('Policy')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Code-enforced limits' })).toBeInTheDocument();
    expect(screen.getByText('sandbox default')).toBeInTheDocument();
  });
});
