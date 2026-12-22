import rawFixture from '../../content/ba2007BayesianWorkflow.json';

export interface ParamSummary {
  mean: number;
  sd: number;
  median: number;
  hdi_low: number;
  hdi_high: number;
  hdi_prob: number;
  r_hat: number | null;
  ess_bulk: number | null;
  ess_tail: number | null;
  mcse_mean: number | null;
}

export interface PsenseEntry {
  prior: number;
  likelihood: number;
  diagnosis: string;
}

export interface ModelFit {
  summary: {
    family: string;
    k: number;
    hdi_prob: number;
    n_obs: number;
    n_subjects: number;
    bias: ParamSummary;
    sigma_between: ParamSummary;
    sigma_within: ParamSummary;
    sigma_total: ParamSummary;
    loa_lower: ParamSummary;
    loa_upper: ParamSummary;
    icc: ParamSummary;
    nu: ParamSummary | null;
    sigma_within_marginal_sd: ParamSummary | null;
    prob_bias_gt_zero: number;
    n_divergences: number;
    n_chains: number;
    n_draws: number;
    random_seed: number;
  };
  convergence: {
    rhat: { max: number; ok: boolean; problematic_params: string[] };
    ess_bulk: { min: number; threshold: number; ok: boolean; problematic_params: string[] };
    ess_tail: { min: number; threshold: number; ok: boolean; problematic_params: string[] };
    divergences: { count: number; pct: number; ok: boolean };
    treedepth: { ok: boolean; n_max: number; max_observed: number | null; pct: number };
    bfmi: { ok: boolean; values: number[]; failed_chains: number[] };
    n_chains: number;
    n_draws: number;
    all_ok: boolean;
  };
  loo: {
    elpd: number;
    se: number;
    p_loo: number;
    pareto_k: {
      max: number;
      n_bad: number;
      n_marginal: number;
      n_nonfinite: number;
      ok: boolean;
    };
    computed: boolean;
  };
  calibration: {
    pit_ecdf_inside_bands: boolean;
    coverage_ecdf_inside_bands: boolean;
    well_calibrated: boolean;
    mean_pit_deviation: number;
    mean_coverage_deviation: number;
    calibration_diagnosis: string;
  };
  psense: Record<string, PsenseEntry>;
  check_diagnostics: {
    convergence: { rating: string };
    loo: { rating: string };
    calibration: { rating: string; diagnosis: string };
    psense: { rating: string; flagged_params: string[] };
  };
}

export interface ModelComparisonRow {
  rank: number;
  elpd_loo: number;
  se: number;
  p_loo: number;
  elpd_diff: number;
  dse: number;
  weight: number;
  warning: boolean;
  pareto_k_max: number;
  pareto_k_n_bad: number;
  pareto_k_n_marginal: number;
}

export interface BayesianWorkflowFixture {
  schema_version: string;
  dataset: {
    name: string;
    citation: string;
    n_obs: number;
    n_subjects: number;
    sizes_as_analysed: number[];
    k_loa: number;
    hdi_prob: number;
  };
  frequentist: {
    method: string;
    n_boot: number;
    confidence: number;
    random_seed: number;
    bias: number;
    bias_ci: [number, number];
    sigma_between: number;
    sigma_within: number;
    sigma_total: number;
    icc: number;
    n_effective: number;
    loa_lower: number;
    loa_lower_ci: [number, number];
    loa_upper: number;
    loa_upper_ci: [number, number];
    naive_ignoring_subjects: {
      sd: number;
      loa_lower: number;
      loa_upper: number;
    };
  };
  bayesian: {
    normal: ModelFit;
    student_t: ModelFit;
  };
  model_comparison: {
    normal: ModelComparisonRow;
    student_t: ModelComparisonRow;
  };
  environment: {
    python: string;
    pymc: string;
    nutpie: string;
    arviz: string;
  };
}

export const BAYESIAN_FIXTURE = rawFixture as unknown as BayesianWorkflowFixture;

export function fmt(value: number, digits = 3): string {
  return value.toFixed(digits);
}

export function fmtInterval(low: number, high: number, digits = 2): string {
  return `[${low.toFixed(digits)}, ${high.toFixed(digits)}]`;
}

export function fmtParamMeanHdi(param: ParamSummary, digits = 3, hdiDigits = 2): string {
  return `${param.mean.toFixed(digits)} ${fmtInterval(param.hdi_low, param.hdi_high, hdiDigits)}`;
}

export function fmtPct(fraction: number, digits = 1): string {
  return `${(fraction * 100).toFixed(digits)}%`;
}
