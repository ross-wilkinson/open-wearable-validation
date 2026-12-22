import { useState, type JSX } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import NextSteps from '../../app/study/NextSteps.tsx';
import {
  AGREEKIT_BAYES_INSTALL_COMMAND,
  AGREEKIT_BAYES_REPORT_URL,
  AGREEKIT_BIDMC_REPORT_URL,
  AGREEKIT_REPO_URL,
  AGREEKIT_SMALL_N_REPORT_URL,
} from '../../content/agreekit.ts';
import { BLAND_ALTMAN_2007 } from '../../content/citations.ts';
import {
  BAYESIAN_FIXTURE,
  fmt,
  fmtInterval,
  fmtPct,
  type ParamSummary,
} from './bayesianWorkflowData.ts';

const PYTHON_SNIPPET = `from agreekit.bayes import fit_bayesian_bland_altman, summarize_bayesian_ba

# Optional extras: ${AGREEKIT_BAYES_INSTALL_COMMAND}
# PyMC, nutpie, and ArviZ are imported lazily on first call.
idata = fit_bayesian_bland_altman(
    diffs=df["device"] - df["reference"],
    subjects=df["subject_id"],
    family="student_t",     # or "normal"
    k=${BAYESIAN_FIXTURE.dataset.k_loa.toFixed(2)},                 # match Bland & Altman (2007)
    draws=${BAYESIAN_FIXTURE.bayesian.normal.summary.n_draws},
    tune=1000,
    target_accept=0.95,
)

summary = summarize_bayesian_ba(idata, hdi_prob=${BAYESIAN_FIXTURE.dataset.hdi_prob.toFixed(2)})
print(summary.to_dict())`;

interface ComparisonRow {
  key: string;
  label: string;
  note?: string;
  freqMain: string;
  freqSub?: string;
  normMain: string;
  normSub?: string;
  studentMain: string;
  studentSub?: string;
  badgeNorm?: { text: string; tone: 'good' | 'fair' };
  badgeStudent?: { text: string; tone: 'good' | 'fair' };
}

function hdiRange(param: ParamSummary, digits = 2): string {
  return `${Math.round(param.hdi_prob * 100)}% HDI ${fmtInterval(param.hdi_low, param.hdi_high, digits)}`;
}

export function BayesianWorkflowPage(): JSX.Element {
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const { dataset, frequentist: freq, bayesian, model_comparison: comp, environment } =
    BAYESIAN_FIXTURE;
  const normal = bayesian.normal;
  const studentT = bayesian.student_t;

  const hdiPct = Math.round(dataset.hdi_prob * 100);
  const ciPct = Math.round(freq.confidence * 100);
  const minReps = Math.min(...dataset.sizes_as_analysed);
  const maxReps = Math.max(...dataset.sizes_as_analysed);

  const normalPsense = normal.psense;
  const biasCjs = normalPsense.bias?.prior ?? 0;
  const swCjs = normalPsense.sigma_within?.prior ?? 0;
  const sbCjs = normalPsense.sigma_between?.prior ?? 0;
  const stCjs = normalPsense.sigma_total?.prior ?? 0;
  const loaLowCjs = normalPsense.loa_lower?.prior ?? 0;
  const loaHighCjs = normalPsense.loa_upper?.prior ?? 0;
  const iccCjs = normalPsense.icc?.prior ?? 0;

  const priorSensitiveVals = [sbCjs, stCjs, loaLowCjs, loaHighCjs, iccCjs];
  const psenseMin = Math.min(...priorSensitiveVals);
  const psenseMax = Math.max(...priorSensitiveVals);

  const totalDrawsNormal = normal.summary.n_chains * normal.summary.n_draws;
  const totalDrawsStudent = studentT.summary.n_chains * studentT.summary.n_draws;

  const freqLoaLowerWidth = freq.loa_lower_ci[1] - freq.loa_lower_ci[0];
  const bayesLoaLowerWidth = normal.summary.loa_lower.hdi_high - normal.summary.loa_lower.hdi_low;

  const rows: ComparisonRow[] = [
    {
      key: 'bias',
      label: 'Bias',
      note: 'RV − IC mean offset',
      freqMain: fmt(freq.bias, 3),
      freqSub: `${ciPct}% CI ${fmtInterval(freq.bias_ci[0], freq.bias_ci[1], 2)}`,
      normMain: fmt(normal.summary.bias.mean, 3),
      normSub: hdiRange(normal.summary.bias, 2),
      studentMain: fmt(studentT.summary.bias.mean, 3),
      studentSub: hdiRange(studentT.summary.bias, 2),
    },
    {
      key: 'sigma_between',
      label: 'σ_between',
      note: 'Between-subject SD',
      freqMain: fmt(freq.sigma_between, 3),
      freqSub: 'point ANOVA',
      normMain: fmt(normal.summary.sigma_between.mean, 3),
      normSub: hdiRange(normal.summary.sigma_between, 2),
      studentMain: fmt(studentT.summary.sigma_between.mean, 3),
      studentSub: hdiRange(studentT.summary.sigma_between, 2),
    },
    {
      key: 'sigma_within',
      label: 'σ_within',
      note: 'Within-subject scale',
      freqMain: fmt(freq.sigma_within, 3),
      freqSub: 'point ANOVA',
      normMain: fmt(normal.summary.sigma_within.mean, 3),
      normSub: hdiRange(normal.summary.sigma_within, 2),
      studentMain: fmt(studentT.summary.sigma_within.mean, 3),
      studentSub: hdiRange(studentT.summary.sigma_within, 2),
    },
    {
      key: 'sigma_total',
      label: 'σ_total',
      note: '√(σ_b² + σ_w²)',
      freqMain: fmt(freq.sigma_total, 3),
      freqSub: 'point ANOVA',
      normMain: fmt(normal.summary.sigma_total.mean, 3),
      normSub: hdiRange(normal.summary.sigma_total, 2),
      studentMain: fmt(studentT.summary.sigma_total.mean, 3),
      studentSub: hdiRange(studentT.summary.sigma_total, 2),
    },
    {
      key: 'loa_lower',
      label: 'Lower 95% LoA',
      note: `bias − ${dataset.k_loa.toFixed(2)} × σ_total`,
      freqMain: fmt(freq.loa_lower, 3),
      freqSub: `boot CI ${fmtInterval(freq.loa_lower_ci[0], freq.loa_lower_ci[1], 2)}`,
      normMain: fmt(normal.summary.loa_lower.mean, 3),
      normSub: hdiRange(normal.summary.loa_lower, 2),
      studentMain: fmt(studentT.summary.loa_lower.mean, 3),
      studentSub: hdiRange(studentT.summary.loa_lower, 2),
    },
    {
      key: 'loa_upper',
      label: 'Upper 95% LoA',
      note: `bias + ${dataset.k_loa.toFixed(2)} × σ_total`,
      freqMain: fmt(freq.loa_upper, 3),
      freqSub: `boot CI ${fmtInterval(freq.loa_upper_ci[0], freq.loa_upper_ci[1], 2)}`,
      normMain: fmt(normal.summary.loa_upper.mean, 3),
      normSub: hdiRange(normal.summary.loa_upper, 2),
      studentMain: fmt(studentT.summary.loa_upper.mean, 3),
      studentSub: hdiRange(studentT.summary.loa_upper, 2),
    },
    {
      key: 'icc',
      label: 'ICC',
      note: 'σ_b² / (σ_b² + σ_w²)',
      freqMain: fmt(freq.icc, 3),
      freqSub: `N_eff = ${freq.n_effective.toFixed(1)}`,
      normMain: fmt(normal.summary.icc.mean, 3),
      normSub: hdiRange(normal.summary.icc, 2),
      studentMain: fmt(studentT.summary.icc.mean, 3),
      studentSub: hdiRange(studentT.summary.icc, 2),
    },
    {
      key: 'elpd_loo',
      label: 'ELPD LOO',
      note: 'Out-of-sample fit (higher is better)',
      freqMain: '—',
      normMain: fmt(normal.loo.elpd, 2),
      normSub: `± ${fmt(normal.loo.se, 2)} SE`,
      studentMain: fmt(studentT.loo.elpd, 2),
      studentSub: `± ${fmt(studentT.loo.se, 2)} SE`,
    },
    {
      key: 'pareto_k',
      label: 'max Pareto-k',
      note: 'LOO reliability (< 0.5 good)',
      freqMain: '—',
      normMain: fmt(normal.loo.pareto_k.max, 3),
      normSub: `${normal.loo.pareto_k.n_marginal} marginal, ${normal.loo.pareto_k.n_bad} bad`,
      badgeNorm: {
        text: normal.check_diagnostics.loo.rating,
        tone: normal.loo.pareto_k.max < 0.5 ? 'good' : 'fair',
      },
      studentMain: fmt(studentT.loo.pareto_k.max, 3),
      studentSub: `${studentT.loo.pareto_k.n_marginal} marginal, ${studentT.loo.pareto_k.n_bad} bad`,
      badgeStudent: {
        text: studentT.check_diagnostics.loo.rating,
        tone: studentT.loo.pareto_k.max < 0.5 ? 'good' : 'fair',
      },
    },
    {
      key: 'divergences',
      label: 'Divergences',
      note: 'NUTS sampler health',
      freqMain: '—',
      normMain: String(normal.convergence.divergences.count),
      normSub: `R̂ ≤ ${fmt(normal.convergence.rhat.max, 2)} · ${totalDrawsNormal.toLocaleString()} draws`,
      studentMain: String(studentT.convergence.divergences.count),
      studentSub: `R̂ ≤ ${fmt(studentT.convergence.rhat.max, 2)} · ${totalDrawsStudent.toLocaleString()} draws`,
    },
  ];

  function copyText(text: string, setter: (v: boolean) => void) {
    if (typeof navigator !== 'undefined' && navigator?.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setter(true);
          setTimeout(() => setter(false), 2000);
        })
        .catch(() => {});
    }
  }

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      {/* Breadcrumb Bar */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-ink-muted">
          <Link to="/academy" className="hover:text-ink underline-offset-4 hover:underline">
            Validation Academy
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">Bayesian Repeated-Measures Bland–Altman</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/agreekit"
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-series-7/40 hover:text-ink"
          >
            <span>agreekit[bayes] Hub</span>
          </Link>
          <a
            href={AGREEKIT_BAYES_REPORT_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-series-1/50 hover:text-ink"
          >
            <span>Full Report on GitHub</span>
            <ExternalLink size={12} aria-hidden />
          </a>
        </div>
      </nav>

      {/* Hero Banner */}
      <section className="rounded-3xl border border-hairline bg-surface p-6 sm:p-9 shadow-sm">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-series-7/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-series-7">
                ACADEMY · CASE STUDY
              </span>
              <span className="text-xs text-ink-muted">
                Bland &amp; Altman (2007) · N = {dataset.n_subjects} subjects · {dataset.n_obs} pairs
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Bayesian Repeated-Measures Bland–Altman
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-ink-secondary">
              What <strong className="text-ink">N = {dataset.n_subjects} subjects</strong> really
              tells you — and what it doesn&apos;t. Fitting the classic cardiac ejection fraction
              dataset with hierarchical Bayes reveals wider outer Limits of Agreement uncertainty and
              shows exactly which variance components are informed by data versus priors.
            </p>
          </div>

          {/* Dataset Snapshot Card */}
          <div className="w-full shrink-0 rounded-2xl border border-hairline bg-plane p-5 lg:w-80">
            <div className="border-b border-hairline pb-2 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Benchmark Configuration
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              <div>
                <dt className="text-ink-muted">Subjects (J)</dt>
                <dd className="tabular font-semibold text-ink">{dataset.n_subjects}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Paired Obs (N)</dt>
                <dd className="tabular font-semibold text-ink">
                  {dataset.n_obs} ({minReps}–{maxReps}/subj)
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">LoA Multiplier</dt>
                <dd className="tabular font-semibold text-ink">k = {dataset.k_loa.toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Interval Level</dt>
                <dd className="tabular font-semibold text-ink">
                  {ciPct}% CI / {hdiPct}% HDI
                </dd>
              </div>
              <div className="col-span-2 pt-0.5 text-[11px] text-ink-muted">
                PyMC {environment.pymc} · nutpie {environment.nutpie} · ArviZ {environment.arviz}
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="rounded-3xl border border-hairline bg-surface p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-hairline pb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Side-by-Side Comparison: Frequentist vs. Hierarchical Bayes
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Every value is loaded directly from{' '}
              <code className="rounded bg-ink/5 px-1.5 py-0.5 font-mono text-xs text-ink">
                ba2007_owv_fixture.json
              </code>{' '}
              generated by <code className="font-mono text-xs">agreekit</code>.
            </p>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-hairline bg-plane px-3 py-1 text-xs font-medium text-ink-secondary">
            ΔELPD = {fmt(comp.student_t.elpd_diff, 2)} ± {fmt(comp.student_t.dse, 2)} (tie)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-hairline text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                <th className="py-3 pr-4">Quantity</th>
                <th className="py-3 px-4">
                  Frequentist BA (2007)
                  <span className="block font-normal normal-case tracking-normal text-ink-muted">
                    ANOVA + {freq.n_boot.toLocaleString()} cluster bootstrap
                  </span>
                </th>
                <th className="py-3 px-4">
                  Bayesian Hierarchical Normal
                  <span className="block font-normal normal-case tracking-normal text-ink-muted">
                    Mean, {hdiPct}% HDI
                  </span>
                </th>
                <th className="py-3 pl-4">
                  Bayesian Hierarchical Student-t
                  <span className="block font-normal normal-case tracking-normal text-ink-muted">
                    Mean, {hdiPct}% HDI
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {rows.map((row) => (
                <tr key={row.key} className="align-top">
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-ink">{row.label}</div>
                    {row.note && <div className="text-xs text-ink-muted">{row.note}</div>}
                  </td>
                  <td className="py-3 px-4">
                    <div className="tabular font-semibold text-ink">{row.freqMain}</div>
                    {row.freqSub && (
                      <div className="tabular text-xs text-ink-muted">{row.freqSub}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular font-semibold text-ink">{row.normMain}</span>
                      {row.badgeNorm && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            row.badgeNorm.tone === 'good'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {row.badgeNorm.text}
                        </span>
                      )}
                    </div>
                    {row.normSub && (
                      <div className="tabular text-xs text-ink-muted">{row.normSub}</div>
                    )}
                  </td>
                  <td className="py-3 pl-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular font-semibold text-ink">{row.studentMain}</span>
                      {row.badgeStudent && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            row.badgeStudent.tone === 'good'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {row.badgeStudent.text}
                        </span>
                      )}
                    </div>
                    {row.studentSub && (
                      <div className="tabular text-xs text-ink-muted">{row.studentSub}</div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-plane px-4 py-3 text-xs text-ink-secondary">
          <span>
            <strong className="text-ink">Additional Student-t check:</strong>{' '}
            {studentT.summary.nu ? (
              <>
                degrees of freedom{' '}
                <span className="tabular font-mono text-ink">
                  ν = {fmt(studentT.summary.nu.mean, 1)}
                </span>{' '}
                ({hdiPct}% HDI{' '}
                <span className="tabular">
                  {fmtInterval(studentT.summary.nu.hdi_low, studentT.summary.nu.hdi_high, 1)}
                </span>
                )
              </>
            ) : null}
            {studentT.summary.sigma_within_marginal_sd ? (
              <>
                {' '}
                · implied marginal SD{' '}
                <span className="tabular font-mono text-ink">
                  {fmt(studentT.summary.sigma_within_marginal_sd.mean, 3)}
                </span>
              </>
            ) : null}
            {' · '}P(bias &gt; 0):{' '}
            <span className="tabular font-semibold text-ink">
              {fmtPct(normal.summary.prob_bias_gt_zero, 1)}
            </span>{' '}
            (Normal),{' '}
            <span className="tabular font-semibold text-ink">
              {fmtPct(studentT.summary.prob_bias_gt_zero, 1)}
            </span>{' '}
            (Student-t).
          </span>
          <span className="tabular text-ink-muted">
            Naive unclustered SD: {fmt(freq.naive_ignoring_subjects.sd, 3)}, LoA{' '}
            {fmtInterval(
              freq.naive_ignoring_subjects.loa_lower,
              freq.naive_ignoring_subjects.loa_upper,
              2,
            )}
          </span>
        </div>
      </section>

      {/* 3 Wearable Validation Takeaways */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Three Takeaways for Wearable Validation Teams
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            What changes when you move from plug-in ANOVA point estimates to a full hierarchical
            Bayesian workflow at small subject counts:
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-surface p-6">
            <div className="flex size-10 items-center justify-center rounded-xl bg-series-1/10 text-series-1">
              <Scale size={20} aria-hidden />
            </div>
            <h3 className="text-base font-bold leading-snug text-ink">
              1. Why LoA uncertainty is wider under Bayes at N = {dataset.n_subjects}
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              The cluster-bootstrap {ciPct}% CI for Lower LoA spans{' '}
              <span className="tabular font-mono text-xs font-semibold text-ink">
                {fmtInterval(freq.loa_lower_ci[0], freq.loa_lower_ci[1], 2)}
              </span>{' '}
              (width {fmt(freqLoaLowerWidth, 2)}), while the Normal {hdiPct}% HDI spans{' '}
              <span className="tabular font-mono text-xs font-semibold text-ink">
                {fmtInterval(
                  normal.summary.loa_lower.hdi_low,
                  normal.summary.loa_lower.hdi_high,
                  2,
                )}
              </span>{' '}
              (width {fmt(bayesLoaLowerWidth, 2)}). Integrating over right-skewed uncertainty in{' '}
              <span className="font-mono text-xs">σ_between</span> captures tail risk that a
              plug-in variance estimate leaves out.
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-surface p-6">
            <div className="flex size-10 items-center justify-center rounded-xl bg-series-2/10 text-series-2">
              <Activity size={20} aria-hidden />
            </div>
            <h3 className="text-base font-bold leading-snug text-ink">
              2. Where the data actually informs the model
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Power-scaling prior sensitivity (<span className="font-mono text-xs">CJS</span>) shows{' '}
              <span className="font-mono text-xs">bias</span> ({fmt(biasCjs, 3)}) and{' '}
              <span className="font-mono text-xs">σ_within</span> ({fmt(swCjs, 3)}, {dataset.n_obs}{' '}
              pairs) are firmly data-driven. In contrast,{' '}
              <span className="font-mono text-xs">σ_between</span> ({fmt(sbCjs, 3)}),{' '}
              <span className="font-mono text-xs">σ_total</span> ({fmt(stCjs, 3)}),{' '}
              <span className="font-mono text-xs">LoA</span> ({fmt(loaLowCjs, 3)} /{' '}
              {fmt(loaHighCjs, 3)}), and <span className="font-mono text-xs">ICC</span> (
              {fmt(iccCjs, 3)}) stay prior-sensitive ({fmt(psenseMin, 2)}–{fmt(psenseMax, 2)})
              because {dataset.n_subjects} subjects is small.
            </p>
          </article>

          <article className="flex flex-col gap-3 rounded-2xl border border-hairline bg-surface p-6">
            <div className="flex size-10 items-center justify-center rounded-xl bg-series-3/10 text-series-3">
              <ShieldCheck size={20} aria-hidden />
            </div>
            <h3 className="text-base font-bold leading-snug text-ink">
              3. LOO-PIT calibration &amp; Student-t check
            </h3>
            <p className="text-sm leading-relaxed text-ink-secondary">
              Both models pass convergence (
              <span className="tabular font-mono text-xs">
                R̂ ≤ {fmt(normal.convergence.rhat.max, 2)}
              </span>
              , {normal.convergence.divergences.count} divergences) and LOO-PIT calibration (inside
              99% simultaneous bands). Swapping to Student-t lowers max Pareto-k from{' '}
              <span className="tabular font-mono text-xs font-semibold text-ink">
                {fmt(normal.loo.pareto_k.max, 3)}
              </span>{' '}
              ({normal.check_diagnostics.loo.rating}) to{' '}
              <span className="tabular font-mono text-xs font-semibold text-ink">
                {fmt(studentT.loo.pareto_k.max, 3)}
              </span>{' '}
              ({studentT.check_diagnostics.loo.rating}) with{' '}
              <span className="tabular font-mono text-xs font-semibold text-ink">
                ν = {fmt(studentT.summary.nu?.mean ?? 0, 1)}
              </span>
              .
            </p>
          </article>
        </div>
      </section>

      {/* Diagnostic Figures */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Diagnostic Figures
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Direct outputs from the verified <code className="font-mono text-xs">agreekit</code>{' '}
            workflow run on Bland &amp; Altman (2007), Table 1.
          </p>
        </div>

        <figure className="overflow-hidden rounded-3xl border border-hairline bg-surface p-4 sm:p-6 space-y-3">
          <div className="rounded-2xl border border-hairline bg-white p-3 sm:p-4">
            <img
              src="/images/bayesian-workflow/loa_comparison.png"
              alt="Horizontal interval comparison across Bias, Lower 95% LoA, Upper 95% LoA, and sigma_total for Frequentist Bland-Altman 2007 (95% CI), Bayesian Normal (94% HDI), and Bayesian Student-t (94% HDI)"
              className="mx-auto block h-auto w-full max-w-4xl"
            />
          </div>
          <figcaption className="text-sm leading-relaxed text-ink-secondary">
            <strong className="text-ink">Interval comparison:</strong> All three estimators agree
            closely on average bias, but both Bayesian hierarchical models report visibly wider outer
            bounds on Lower and Upper 95% LoA than the plug-in cluster bootstrap because they propagate
            full posterior uncertainty in <span className="font-mono text-xs">σ_between</span>.
          </figcaption>
        </figure>

        <div className="grid gap-5 lg:grid-cols-2">
          <figure className="flex flex-col gap-3 overflow-hidden rounded-3xl border border-hairline bg-surface p-4 sm:p-6">
            <div className="flex flex-1 items-center rounded-2xl border border-hairline bg-white p-3">
              <img
                src="/images/bayesian-workflow/normal_pit_ecdf.png"
                alt="LOO-PIT delta ECDF calibration curve staying inside the shaded 99% simultaneous uniformity band for the Bayesian Normal model"
                className="mx-auto block h-auto w-full"
              />
            </div>
            <figcaption className="text-sm leading-relaxed text-ink-secondary">
              <strong className="text-ink">LOO-PIT calibration check (Normal):</strong> The blue
              step curve stays comfortably inside the shaded 99% simultaneous uniformity band,
              confirming no gross miscalibration across the 60 paired differences (
              <span className="tabular font-mono text-xs">
                pit_ecdf_inside_bands = {String(normal.calibration.pit_ecdf_inside_bands)}
              </span>
              ).
            </figcaption>
          </figure>

          <figure className="flex flex-col gap-3 overflow-hidden rounded-3xl border border-hairline bg-surface p-4 sm:p-6">
            <div className="flex flex-1 items-center rounded-2xl border border-hairline bg-white p-3">
              <img
                src="/images/bayesian-workflow/normal_psense.png"
                alt="Power-scaling prior sensitivity CDF panels for bias, sigma_between, sigma_within, sigma_total, loa_lower, loa_upper, and icc comparing alpha 0.8, 1.0, and 1.25"
                className="mx-auto block h-auto w-full"
              />
            </div>
            <figcaption className="text-sm leading-relaxed text-ink-secondary">
              <strong className="text-ink">Power-scaling prior sensitivity (Normal):</strong> Curves
              for <span className="font-mono text-xs">bias</span> and{' '}
              <span className="font-mono text-xs">σ_within</span> nearly overlap when the prior is
              scaled, showing strong data dominance. Curves for{' '}
              <span className="font-mono text-xs">σ_between</span>,{' '}
              <span className="font-mono text-xs">LoA</span>, and{' '}
              <span className="font-mono text-xs">ICC</span> spread apart — the direct signature of
              only {dataset.n_subjects} subjects informing between-subject variance.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Further Evidence: Small-N Coverage & Real Wearable Artifacts */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Further Evidence: Small-N Coverage &amp; Real Wearable Artifacts
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Stress-testing hierarchical Bayes beyond Table 1: a Monte Carlo coverage audit across
            small sample sizes and a clinical PPG validation benchmark on PhysioNet{' '}
            <code className="font-mono text-xs">BIDMC</code>.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-series-1/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-series-1">
                  Case Study 1 · Simulation
                </span>
                <span className="text-xs text-ink-muted">R = 400/N · BA 2007 DGP</span>
              </div>
              <h3 className="text-lg font-bold leading-snug text-ink">
                Small-N Coverage Audit (N = 8–40)
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                Percentile cluster bootstrap under-covers systematically at small subject counts,
                collapsing to{' '}
                <strong className="tabular text-ink">73.2%</strong> (
                <span className="font-mono text-xs">σ_between</span>) and{' '}
                <strong className="tabular text-ink">76.0%–77.5%</strong> (
                <span className="font-mono text-xs">LoA</span>) at{' '}
                <span className="tabular font-mono text-xs">N = 8</span>,{' '}
                <strong className="tabular text-ink">79.2%</strong> (
                <span className="font-mono text-xs">σ_total</span>) at{' '}
                <span className="tabular font-mono text-xs">N = 12</span>, and{' '}
                <strong className="tabular text-ink">88.8%</strong> even at{' '}
                <span className="tabular font-mono text-xs">N = 40</span>. In contrast,{' '}
                <strong className="text-ink">Hierarchical Bayes (95% ETI)</strong> achieves{' '}
                <strong className="tabular text-ink">93.0–95.5%</strong> nominal coverage across{' '}
                <span className="tabular font-mono text-xs">N = 12–40</span> and is{' '}
                <strong className="tabular text-ink">24–28% narrower</strong> than{' '}
                <code className="font-mono text-xs">BA2007 + Carkeet(J)</code> at{' '}
                <span className="tabular font-mono text-xs">N = 8</span>.
              </p>
            </div>

            <div>
              <a
                href={AGREEKIT_SMALL_N_REPORT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-plane px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-series-1/50 hover:text-ink"
              >
                <span>Read Small-N Coverage Report</span>
                <ExternalLink size={12} aria-hidden />
              </a>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-series-2/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-series-2">
                  Case Studies 2–3 · Clinical PPG
                </span>
                <span className="text-xs text-ink-muted">53 subjects · PULSE − HR</span>
              </div>
              <h3 className="text-lg font-bold leading-snug text-ink">
                PhysioNet BIDMC Real Wearable Artifacts
              </h3>
              <p className="text-sm leading-relaxed text-ink-secondary">
                On real motion/arrhythmia PPG errors, <strong className="text-ink">Student-t</strong>{' '}
                crushes <strong className="text-ink">Normal</strong> by{' '}
                <strong className="tabular text-ink">ΔELPD_LOO = +1,068.7 ± 116.0</strong> and
                drops <span className="font-mono text-xs">LOO-PIT max |ΔECDF|</span>{' '}
                <strong className="tabular text-ink">4.8×</strong> (
                <span className="tabular font-mono text-xs">0.212 → 0.044</span> for Location-Scale).
                It learns{' '}
                <strong className="tabular font-mono text-xs text-ink">
                  ν = 1.46 [1.32, 1.60]
                </strong>{' '}
                (infinite variance — report predictive quantiles, not{' '}
                <span className="font-mono text-xs">± 1.96σ</span>!) and detects real
                heteroscedasticity (
                <span className="tabular font-mono text-xs font-semibold text-ink">
                  P(b &lt; 0) = 0.9968
                </span>
                ).
              </p>
            </div>

            <div>
              <a
                href={AGREEKIT_BIDMC_REPORT_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-plane px-3 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-series-2/50 hover:text-ink"
              >
                <span>Read BIDMC Case Study Report</span>
                <ExternalLink size={12} aria-hidden />
              </a>
            </div>
          </article>
        </div>

        <figure className="overflow-hidden rounded-3xl border border-hairline bg-surface p-4 sm:p-6 space-y-3">
          <div className="rounded-2xl border border-hairline bg-white p-3 sm:p-4">
            <img
              src="/images/bayesian-workflow/small_n_coverage.png"
              alt="Empirical 95% coverage and mean interval width across N = 8, 12, 20, and 40 subjects comparing Cluster Bootstrap, Bayes Normal ETI and HDI, BA2007 plus Carkeet, and naive unclustered estimates"
              className="mx-auto block h-auto w-full max-w-4xl"
            />
          </div>
          <figcaption className="text-sm leading-relaxed text-ink-secondary">
            <strong className="text-ink">Small-N coverage audit (R = 400/N):</strong> Cluster
            bootstrap coverage drops steeply below nominal at small N (73.2% for{' '}
            <span className="font-mono text-xs">σ_between</span> at N = 8; 88.8% for{' '}
            <span className="font-mono text-xs">σ_total</span> at N = 40), whereas Hierarchical
            Bayes (95% ETI) stays at 93.0–95.5% for N = 12–40 while cutting interval width 24–28% vs.{' '}
            <code className="font-mono text-xs">BA2007 + Carkeet(J)</code> at N = 8.
          </figcaption>
        </figure>

        <div className="grid gap-5 lg:grid-cols-2">
          <figure className="flex flex-col gap-3 overflow-hidden rounded-3xl border border-hairline bg-surface p-4 sm:p-6">
            <div className="flex flex-1 items-center rounded-2xl border border-hairline bg-white p-3">
              <img
                src="/images/bayesian-workflow/bidmc_overlay.png"
                alt="Bland-Altman overlay of 1,740 PULSE minus HR pairs across 53 BIDMC subjects highlighting extreme artifact subjects 39, 41, and 45 alongside Normal LoA, non-parametric quantiles, and Location-Scale Student-t predictive bands"
                className="mx-auto block h-auto w-full"
              />
            </div>
            <figcaption className="text-sm leading-relaxed text-ink-secondary">
              <strong className="text-ink">BIDMC Bland–Altman overlay (53 subjects):</strong>{' '}
              Three subjects with motion/arrhythmia artifacts pull Frequentist Normal LoA outward,
              while Location-Scale Student-t models heavy tails (ν = 1.46) and decreasing variance
              at higher heart rates (<span className="font-mono text-xs">P(b &lt; 0) = 0.9968</span>).
            </figcaption>
          </figure>

          <figure className="flex flex-col gap-3 overflow-hidden rounded-3xl border border-hairline bg-surface p-4 sm:p-6">
            <div className="flex flex-1 items-center rounded-2xl border border-hairline bg-white p-3">
              <img
                src="/images/bayesian-workflow/bidmc_model_comparison.png"
                alt="PSIS-LOO ELPD comparison and LOO-PIT delta ECDF calibration curves on BIDMC comparing Normal, homoscedastic Student-t, and Location-Scale Student-t models"
                className="mx-auto block h-auto w-full"
              />
            </div>
            <figcaption className="text-sm leading-relaxed text-ink-secondary">
              <strong className="text-ink">BIDMC model comparison &amp; LOO-PIT:</strong> Student-t
              improves out-of-sample fit by{' '}
              <span className="tabular font-mono text-xs">ΔELPD_LOO = +1,068.7 ± 116.0</span> and
              cuts <span className="font-mono text-xs">max |ΔECDF|</span> 4.8× from{' '}
              <span className="tabular font-mono text-xs">0.212</span> (Normal) to{' '}
              <span className="tabular font-mono text-xs">0.044</span> (Location-Scale Student-t).
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Reproducible Python Workflow */}
      <section className="rounded-3xl border border-hairline bg-surface p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-hairline pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Code2 size={16} className="text-series-7" aria-hidden />
              <span className="text-xs font-bold uppercase tracking-wider text-series-7">
                Run It Yourself
              </span>
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Optional Bayesian Extension in agreekit
            </h2>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-hairline bg-plane px-3.5 py-2 font-mono text-xs font-semibold text-ink">
            <span className="text-series-7 select-none">$</span>
            <span>{AGREEKIT_BAYES_INSTALL_COMMAND}</span>
            <button
              type="button"
              onClick={() => copyText(AGREEKIT_BAYES_INSTALL_COMMAND, setCopiedInstall)}
              aria-label="Copy agreekit bayes install command"
              className="ml-1 text-ink-muted hover:text-ink"
            >
              {copiedInstall ? (
                <CheckCircle2 size={14} className="text-emerald-500" aria-hidden />
              ) : (
                <Copy size={14} aria-hidden />
              )}
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-hairline bg-plane">
          <div className="flex items-center justify-between border-b border-hairline bg-surface/80 px-4 py-2.5">
            <span className="font-mono text-xs font-semibold text-ink">agreekit.bayes</span>
            <button
              type="button"
              onClick={() => copyText(PYTHON_SNIPPET, setCopiedCode)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 py-1 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
            >
              {copiedCode ? (
                <CheckCircle2 size={13} className="text-emerald-500" aria-hidden />
              ) : (
                <Copy size={13} aria-hidden />
              )}
              <span>{copiedCode ? 'Copied' : 'Copy snippet'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink-secondary">
            {PYTHON_SNIPPET}
          </pre>
        </div>

        <p className="text-xs leading-relaxed text-ink-muted">
          Core <code className="font-mono text-ink">agreekit</code> stays lightweight with zero MCMC
          overhead; PyMC, nutpie, and ArviZ load lazily inside{' '}
          <code className="font-mono text-ink">fit_bayesian_bland_altman</code>. On Windows without
          a C++ compiler, pass{' '}
          <code className="font-mono text-ink">compile_kwargs=&#123;&quot;mode&quot;: &quot;NUMBA&quot;&#125;</code>
          .
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={AGREEKIT_BAYES_REPORT_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-xs font-semibold text-plane shadow-sm transition-opacity hover:opacity-90"
          >
            <span>Read Full Bayesian Workflow Report</span>
            <ExternalLink size={14} aria-hidden />
          </a>
          <a
            href={AGREEKIT_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-plane px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-ink/5"
          >
            <span>agreekit Repository</span>
            <ExternalLink size={14} aria-hidden />
          </a>
        </div>
      </section>

      {/* Citation */}
      <section className="rounded-2xl border border-hairline bg-surface p-5 text-xs leading-relaxed text-ink-secondary">
        <span className="font-bold uppercase tracking-wider text-ink-muted">Reference · </span>
        {BLAND_ALTMAN_2007.url ? (
          <a
            href={BLAND_ALTMAN_2007.url}
            target="_blank"
            rel="noreferrer"
            className="hover:text-ink underline decoration-hairline underline-offset-2"
          >
            {BLAND_ALTMAN_2007.text}
          </a>
        ) : (
          BLAND_ALTMAN_2007.text
        )}
      </section>

      <NextSteps
        steps={[
          {
            to: '/agreekit',
            title: 'agreekit: Python Analysis Engine',
            description:
              'Explore the core agreement table, SpO2 Arms, sleep hypnogram, and MCP server workflows.',
          },
          {
            to: '/repeated-measures',
            title: 'Repeated Measures Designer',
            description:
              'Plan how many subjects vs. replicates you need before running a clustered study.',
          },
          {
            to: '/academy',
            title: 'Back to Validation Academy',
            description:
              'Return to the 8-module PulseBand 2 curriculum and cross-domain case studies.',
          },
        ]}
      />
    </div>
  );
}

export default BayesianWorkflowPage;
