import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithStudy } from '../test/renderWithStudy.tsx';
import HomePage from './HomePage.tsx';
import { AGREEKIT_INSTALL_COMMAND } from '../content/agreekit.ts';
import { REFERENCE_CATALOG_LISTED } from '../config/features.ts';

describe('HomePage Portal', () => {
  it('renders the hero title, exact subtitle, and borderless raw PPG vs ECG traces, with no hero buttons', () => {
    renderWithStudy(<HomePage />);

    const h1 = screen.getByRole('heading', {
      level: 1,
      name: /validate wearable sensors & health algorithms/i,
    });
    expect(h1).toBeInTheDocument();

    expect(
      screen.getByText(
        'Good wearable validation starts with good decisions. These free tools help your team plan the study, spend wisely, and report what you find.',
      ),
    ).toBeInTheDocument();

    // The hero has no buttons: the step guide below it is the way in.
    const hero = h1.closest('section');
    expect(hero?.querySelectorAll('div.text-center a, div.text-center button')).toHaveLength(0);

    expect(
      screen.getByRole('img', {
        name: /stacked physiological waveform comparison showing optical ppg systolic peaks/i,
      }),
    ).toBeInTheDocument();
  });

  it('renders the step guide, with each step jumping to its section and no question heading', () => {
    renderWithStudy(<HomePage />);

    const guide = screen.getByRole('navigation', { name: 'Steps of a validation study' });
    const steps = [
      { num: '01', verb: 'Learn', name: 'Validation Academy' },
      { num: '02', verb: 'Baseline', name: 'Health data' },
      ...(REFERENCE_CATALOG_LISTED ? [{ num: '03', verb: 'Reference', name: 'Reference devices' }] : []),
      { num: '04', verb: 'Size', name: 'Protocol Studio' },
      { num: '05', verb: 'Decide', name: 'Report Studio' },
      { num: '06', verb: 'Audit', name: 'Pitfall Explorer' },
      { num: '07', verb: 'Automate', name: 'agreekit' },
    ];
    const links = within(guide).getAllByRole('link');
    expect(links).toHaveLength(steps.length);
    steps.forEach(({ num, verb, name }, idx) => {
      expect(links[idx]).toHaveAttribute('href', `#band-${num}`);
      expect(links[idx]).toHaveTextContent(`${num} · ${verb}`);
      expect(links[idx]).toHaveTextContent(name);
    });
    expect(screen.queryByText(/where is your study/i)).not.toBeInTheDocument();
  });

  it('renders the numbered sections in guide order, each with its eyebrow, title, and full-row link', () => {
    const { container } = renderWithStudy(<HomePage />);

    const bands = [
      { id: 'band-01', eyebrow: '01 · LEARNING STUDIO', title: 'The Validation Academy: Learn wearable validation hands-on', destination: '/academy' },
      { id: 'band-02', eyebrow: '02 · HEALTH DATA CATALOG', title: 'Base your protocol on population data', destination: '/health-data-distributions' },
      ...(REFERENCE_CATALOG_LISTED
        ? [{ id: 'band-03', eyebrow: '03 · REFERENCE DEVICE CATALOG', title: 'Evaluate clinical reference standards', destination: '/reference-device-catalog' }]
        : []),
      { id: 'band-04', eyebrow: '04 · PROTOCOL STUDIO', title: 'Design your validation study', destination: '/protocol-studio' },
      { id: 'band-05', eyebrow: '05 · REPORT STUDIO', title: 'Evaluate product launch readiness', destination: '/report-studio/overview' },
      { id: 'band-06', eyebrow: '06 · PITFALL EXPLORER', title: 'Avoid costly statistical pitfalls', destination: '/explainers' },
      { id: 'band-07', eyebrow: '07 · AGREEKIT', title: 'Execute agreement analyses in Python', destination: '/agreekit' },
    ];

    const rendered = [...container.querySelectorAll('[id^="band-"]')].map((el) => el.id);
    expect(rendered).toEqual(bands.map((b) => b.id));

    for (const band of bands) {
      const el = container.querySelector<HTMLElement>(`#${band.id}`)!;
      expect(within(el).getByText(band.eyebrow, { exact: false })).toBeInTheDocument();
      expect(within(el).getByRole('heading', { level: 2, name: band.title })).toBeInTheDocument();
      expect(el.querySelector(':scope > a')).toHaveAttribute('href', band.destination);
    }

    if (REFERENCE_CATALOG_LISTED) {
      expect(
        screen.getByText(/12 Verified Gold-Standard · Silver & Bronze in progress/i),
      ).toBeInTheDocument();
    } else {
      expect(screen.queryByText(/REFERENCE DEVICE CATALOG/)).not.toBeInTheDocument();
    }
  });

  it('renders Report Studio GO and NO GO decision quadrants and Pitfall Explorer Bias Trap visual', () => {
    renderWithStudy(<HomePage />);

    expect(screen.getByText('GO')).toBeInTheDocument();
    expect(screen.getByText('NO GO')).toBeInTheDocument();
    expect(screen.getByText(/r = 0\.96/i)).toBeInTheDocument();
  });

  it('renders the Python agreekit section with pip install command and capabilities', () => {
    renderWithStudy(<HomePage />);

    expect(screen.getByText(`$ ${AGREEKIT_INSTALL_COMMAND}`)).toBeInTheDocument();
    expect(screen.getByText(/bland-altman/i)).toBeInTheDocument();
    expect(screen.getByText(/bootstrap ci/i)).toBeInTheDocument();
    expect(screen.getByText(/non-inferiority/i)).toBeInTheDocument();
  });

  it('uses equal 320px vertical cadence across all 7 full-width narrative sections', () => {
    const { container } = renderWithStudy(<HomePage />);

    const verticalSlots = container.querySelectorAll('[id^="band-"].lg\\:h-\\[320px\\]');
    expect(verticalSlots.length).toBe(REFERENCE_CATALOG_LISTED ? 7 : 6);
  });
});

describe('HomePage reference catalog counts', () => {
  it.runIf(REFERENCE_CATALOG_LISTED)('matches the number of devices in each tier of the catalog', async () => {
    const { REFERENCE_DEVICES } = await import('../content/referenceDevices/catalog.ts');
    renderWithStudy(<HomePage />);
    for (const tier of ['gold', 'silver', 'bronze'] as const) {
      const n = REFERENCE_DEVICES.filter((d) => d.tier === tier).length;
      expect(screen.getAllByText(`${n} devices`).length).toBeGreaterThan(0);
    }
  });
});
