import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StudioSubNav from './StudioSubNav.tsx';

describe('StudioSubNav', () => {
  it('does not render on non-studio routes', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <StudioSubNav />
      </MemoryRouter>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders Protocol Studio pills and marks the active route with aria-current="page"', () => {
    render(
      <MemoryRouter initialEntries={['/repeated-measures']}>
        <StudioSubNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole('navigation', { name: /protocol studio tools/i });
    expect(nav).toBeInTheDocument();

    const active = screen.getByRole('link', { name: 'Rep. Measures' });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active).toHaveAttribute('href', '/repeated-measures');

    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/protocol-studio',
    );
    expect(screen.getByRole('link', { name: 'Sample Size' })).toHaveAttribute('href', '/agreement');
    expect(screen.getByRole('link', { name: 'Precision' })).toHaveAttribute('href', '/precision');
    expect(screen.getByRole('link', { name: 'Recruitment' })).toHaveAttribute(
      'href',
      '/demographics',
    );
    expect(screen.getByRole('link', { name: 'Timeline' })).toHaveAttribute('href', '/timeline');
  });

  it('renders Report Studio pills and marks the active route with aria-current="page"', () => {
    render(
      <MemoryRouter initialEntries={['/chance-kpi']}>
        <StudioSubNav />
      </MemoryRouter>,
    );

    const nav = screen.getByRole('navigation', { name: /report studio tools/i });
    expect(nav).toBeInTheDocument();

    const active = screen.getByRole('link', { name: 'Pass by Chance?' });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active).toHaveAttribute('href', '/chance-kpi');

    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/report-studio/overview',
    );
    expect(screen.getByRole('link', { name: 'Report Workbench' })).toHaveAttribute(
      'href',
      '/report-studio',
    );
    expect(screen.getByRole('link', { name: 'Effect Size' })).toHaveAttribute(
      'href',
      '/effect-size',
    );
  });
});
