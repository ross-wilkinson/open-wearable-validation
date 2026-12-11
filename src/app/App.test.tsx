import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.tsx';
import { REFERENCE_CATALOG_LISTED, REFERENCE_CATALOG_PATHS } from '../config/features.ts';

describe('App shell', () => {
  it('renders the home page at the default route', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', {
        name: /validate wearable sensors & health algorithms/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders all portal tiles on the home page', () => {
    render(<App />);
    const tileHeadings = [
      'Design your validation study',
      'Evaluate product launch readiness',
      'Avoid costly statistical pitfalls',
      'The Validation Academy: Learn wearable validation hands-on',
      'Execute agreement analyses in Python',
      'Ground your protocol in population data',
      ...(REFERENCE_CATALOG_LISTED ? ['Evaluate clinical reference standards'] : []),
    ];
    for (const title of tileHeadings) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
  });

  it('gates or lists Reference Device Catalog routes according to feature flag', () => {
    for (const path of REFERENCE_CATALOG_PATHS) {
      window.history.pushState({}, '', path);
      const { unmount } = render(<App />);
      if (REFERENCE_CATALOG_LISTED) {
        expect(window.location.pathname).toBe(path);
      } else {
        expect(window.location.pathname).toBe('/');
        expect(screen.queryByRole('link', { name: /reference device catalog/i })).not.toBeInTheDocument();
      }
      unmount();
    }
    window.history.pushState({}, '', '/');
  });

  it('renders StudioSubNav on studio routes and omits it on home', () => {
    window.history.pushState({}, '', '/');
    const { unmount } = render(<App />);
    expect(screen.queryByRole('navigation', { name: /protocol studio tools/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: /report studio tools/i })).not.toBeInTheDocument();
    unmount();

    window.history.pushState({}, '', '/agreement');
    const { unmount: unmountAgreement } = render(<App />);
    const protoNav = screen.getByRole('navigation', { name: /protocol studio tools/i });
    expect(protoNav).toBeInTheDocument();
    expect(protoNav.querySelector('[aria-current="page"]')).toHaveTextContent('Sample Size');
    unmountAgreement();

    window.history.pushState({}, '', '/report-studio');
    const { unmount: unmountReport } = render(<App />);
    const reportNav = screen.getByRole('navigation', { name: /report studio tools/i });
    expect(reportNav).toBeInTheDocument();
    expect(reportNav.querySelector('[aria-current="page"]')).toHaveTextContent('Report Workbench');
    unmountReport();

    window.history.pushState({}, '', '/');
  });

  it('displays links to Health Data Catalog and agreekit', () => {
    render(<App />);
    expect(
      screen.getAllByRole('link', { name: /population data|health data/i }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole('link', { name: /execute agreement analyses in python|agreekit/i }).length,
    ).toBeGreaterThan(0);
  });

  it('shows a not-found page for an unknown route', () => {
    window.history.pushState({}, '', '/does-not-exist');
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /page not found/i }),
    ).toBeInTheDocument();
  });

  it('cycles the theme and stamps it on the document element', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Starts on 'system', which is represented by the *absence* of the
    // attribute rather than a value. On a light OS, the first click goes to dark.
    expect(document.documentElement).not.toHaveAttribute('data-theme');

    await user.click(screen.getByRole('button', { name: /switch to dark theme/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');

    await user.click(screen.getByRole('button', { name: /switch to light theme/i }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');

    await user.click(screen.getByRole('button', { name: /switch to system theme/i }));
    expect(document.documentElement).not.toHaveAttribute('data-theme');
  });
});
