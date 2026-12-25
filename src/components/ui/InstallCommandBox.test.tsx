import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InstallCommandBox } from './InstallCommandBox';

describe('InstallCommandBox', () => {
  it('switches install commands across platform tabs', () => {
    render(<InstallCommandBox />);

    expect(screen.getByText(/install\.sh/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Windows PowerShell' }));
    expect(screen.getByText(/install\.ps1/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'uv tool' }));
    expect(screen.getByText(/uv tool install hachi-og/i)).toBeInTheDocument();
  });
});
