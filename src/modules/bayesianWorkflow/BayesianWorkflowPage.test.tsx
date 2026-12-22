import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderWithStudy } from '../../test/renderWithStudy.tsx';
import BayesianWorkflowPage from './BayesianWorkflowPage.tsx';
import { BAYESIAN_FIXTURE } from './bayesianWorkflowData.ts';
import {
  AGREEKIT_BAYES_INSTALL_COMMAND,
  AGREEKIT_BAYES_REPORT_URL,
  AGREEKIT_BIDMC_REPORT_URL,
  AGREEKIT_SMALL_N_REPORT_URL,
} from '../../content/agreekit.ts';

describe('BayesianWorkflowPage', () => {
  it('renders the case study eyebrow, H1, and fixture-backed comparison table', () => {
    renderWithStudy(<BayesianWorkflowPage />);

    expect(screen.getByText('ACADEMY · CASE STUDY')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /bayesian repeated-measures bland–altman/i,
      }),
    ).toBeInTheDocument();

    const freq = BAYESIAN_FIXTURE.frequentist;
    const norm = BAYESIAN_FIXTURE.bayesian.normal;
    const student = BAYESIAN_FIXTURE.bayesian.student_t;
    const table = within(screen.getByRole('table'));

    expect(table.getByText('Frequentist BA (2007)')).toBeInTheDocument();
    expect(table.getByText('Bayesian Hierarchical Normal')).toBeInTheDocument();
    expect(table.getByText('Bayesian Hierarchical Student-t')).toBeInTheDocument();

    for (const label of [
      'Bias',
      'σ_between',
      'σ_within',
      'σ_total',
      'Lower 95% LoA',
      'Upper 95% LoA',
      'ICC',
      'ELPD LOO',
      'max Pareto-k',
      'Divergences',
    ]) {
      expect(table.getByText(label)).toBeInTheDocument();
    }

    expect(table.getByText(freq.bias.toFixed(3))).toBeInTheDocument();
    expect(table.getByText(norm.loo.elpd.toFixed(2))).toBeInTheDocument();
    expect(table.getByText(student.loo.pareto_k.max.toFixed(3))).toBeInTheDocument();
    expect(table.getByText(norm.loo.pareto_k.max.toFixed(3))).toBeInTheDocument();
    expect(table.getByText('fair')).toBeInTheDocument();
    expect(table.getByText('excellent')).toBeInTheDocument();
  });

  it('renders the three takeaways, three diagnostic plots, Python snippet, and report link', () => {
    renderWithStudy(<BayesianWorkflowPage />);

    expect(
      screen.getByRole('heading', {
        name: /1\. why loa uncertainty is wider under bayes at n = 12/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /2\. where the data actually informs the model/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /3\. loo-pit calibration & student-t check/i,
      }),
    ).toBeInTheDocument();

    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(6);
    const srcs = images.map((img) => img.getAttribute('src'));
    expect(srcs).toEqual([
      '/images/bayesian-workflow/loa_comparison.png',
      '/images/bayesian-workflow/normal_pit_ecdf.png',
      '/images/bayesian-workflow/normal_psense.png',
      '/images/bayesian-workflow/small_n_coverage.png',
      '/images/bayesian-workflow/bidmc_overlay.png',
      '/images/bayesian-workflow/bidmc_model_comparison.png',
    ]);
    for (const img of images) {
      expect(img.getAttribute('alt')?.trim().length).toBeGreaterThan(10);
    }

    expect(
      screen.getByRole('heading', {
        name: /further evidence: small-n coverage & real wearable artifacts/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/73\.2%/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/ΔELPD_LOO = \+1,068\.7 ± 116\.0/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/ν = 1\.46 \[1\.32, 1\.60\]/)).toBeInTheDocument();

    const smallNLink = screen.getByRole('link', { name: /read small-n coverage report/i });
    expect(smallNLink).toHaveAttribute('href', AGREEKIT_SMALL_N_REPORT_URL);

    const bidmcLink = screen.getByRole('link', { name: /read bidmc case study report/i });
    expect(bidmcLink).toHaveAttribute('href', AGREEKIT_BIDMC_REPORT_URL);

    expect(screen.getByText(AGREEKIT_BAYES_INSTALL_COMMAND)).toBeInTheDocument();
    expect(screen.getByText(/fit_bayesian_bland_altman\(/)).toBeInTheDocument();

    const reportLink = screen.getByRole('link', { name: /read full bayesian workflow report/i });
    expect(reportLink).toHaveAttribute('href', AGREEKIT_BAYES_REPORT_URL);
  });
});
