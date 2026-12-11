import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithStudy } from '../test/renderWithStudy.tsx';
import HomePage from './HomePage.tsx';
import { REFERENCE_CATALOG_LISTED } from '../config/features.ts';

describe('HomePage Lifecycle Hub', () => {
  it('renders hero title, balanced CTAs, pip install pill, and PPG vs ECG waveform', () => {
    const { container } = renderWithStudy(<HomePage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /validate wearable sensors & health algorithms/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /plan a study/i })).toHaveAttribute(
      'href',
      '/protocol-studio',
    );
    expect(screen.getByRole('link', { name: /^report studio$/i })).toHaveAttribute(
      'href',
      '/report-studio',
    );
    expect(screen.getByRole('link', { name: /^validation academy$/i })).toHaveAttribute(
      'href',
      '/academy',
    );
    expect(screen.getByText('$ pip install agreekit')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute(
      'href',
      'https://github.com/ross-wilkinson/open-wearable-validation',
    );

    expect(
      screen.getByRole('img', {
        name: /stacked physiological waveform comparison showing optical ppg systolic peaks/i,
      }),
    ).toBeInTheDocument();

    // Zero calculators or input forms on /
    expect(container.querySelectorAll('input, select').length).toBe(0);

    // Zero exclamation marks and zero banned words
    const text = container.textContent ?? '';
    expect(text).not.toContain('!');
    expect(text.toLowerCase()).not.toContain('leverage');
  });

  it('renders all 7 lifecycle pillar cards with exact destinations and honest Reference Catalog framing', () => {
    renderWithStudy(<HomePage />);

    const pillars = [
      {
        title: 'Design your validation study',
        destination: '/protocol-studio',
      },
      {
        title: 'Evaluate launch readiness',
        destination: '/report-studio/overview',
      },
      ...(REFERENCE_CATALOG_LISTED
        ? [
            {
              title: 'Evaluate clinical reference standards',
              destination: '/reference-device-catalog',
            },
          ]
        : []),
      {
        title: 'Ground your protocol in population data',
        destination: '/health-data-distributions',
      },
      {
        title: 'Learn wearable validation hands-on',
        destination: '/academy',
      },
      {
        title: 'Avoid costly statistical pitfalls',
        destination: '/explainers',
      },
      {
        title: 'Execute agreement analyses in Python',
        destination: '/agreekit',
      },
    ];

    for (const pillar of pillars) {
      const heading = screen.getByRole('heading', { level: 2, name: pillar.title });
      expect(heading).toBeInTheDocument();
      expect(heading.querySelector('a')).toHaveAttribute('href', pillar.destination);
    }

    if (REFERENCE_CATALOG_LISTED) {
      expect(screen.getByText(/12 verified gold-standard/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /browse catalog/i })).toHaveAttribute(
        'href',
        '/reference-devices',
      );
    }
  });

  it('renders direct 1-click sub-tool pills for Protocol Studio and Report Studio', () => {
    renderWithStudy(<HomePage />);

    const subTools = [
      { label: 'Sample Size', href: '/agreement' },
      { label: 'Rep. Measures', href: '/repeated-measures' },
      { label: 'Precision', href: '/precision' },
      { label: 'Recruitment', href: '/demographics' },
      { label: 'Timeline', href: '/timeline' },
      { label: 'Report Workbench', href: '/report-studio' },
      { label: 'Pass by Chance?', href: '/chance-kpi' },
      { label: 'Effect Size', href: '/effect-size' },
    ];

    for (const tool of subTools) {
      expect(screen.getByRole('link', { name: tool.label })).toHaveAttribute('href', tool.href);
    }
  });
});
