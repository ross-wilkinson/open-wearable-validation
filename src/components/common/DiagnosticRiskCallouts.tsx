import { Link } from 'react-router-dom';
import { AlertTriangle, Info } from 'lucide-react';

interface SmallNBootstrapCalloutProps {
  /** Number of distinct participants currently configured or required. */
  n: number;
  /** Optional subject symbol shown in the heading (e.g. 'm' or 'N'). */
  symbol?: 'm' | 'N';
  /** Extra classes for placement spacing. */
  className?: string;
}

/**
 * Dynamically shown when a repeated-measures or LoA design involves fewer than
 * 30 subjects, mirroring the agreekit Case Study 1 BA 2007 coverage audit.
 */
export function SmallNBootstrapCallout({
  n,
  symbol = 'N',
  className = '',
}: SmallNBootstrapCalloutProps) {
  if (n >= 30) return null;

  return (
    <div
      role="note"
      aria-label="Small-sample cluster bootstrap caution"
      className={`flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed ${className}`}
    >
      <AlertTriangle
        size={16}
        className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden
      />
      <p className="text-ink-secondary">
        <strong className="font-semibold text-ink">
          Small-N caution ({symbol} = {n} &lt; 30):
        </strong>{' '}
        Percentile cluster bootstrap substantially undercovers variance components and LoA on the
        optimistic side below 30 subjects (73–86% empirical coverage at N = 8–20 in our BA 2007
        audit). Prefer exact/Carkeet intervals or hierarchical Bayes (
        <code className="font-mono text-ink">agreekit[bayes]</code>).{' '}
        <Link
          to="/academy/bayesian-workflow"
          className="font-semibold text-amber-700 underline underline-offset-2 hover:opacity-80 dark:text-amber-300"
        >
          Bayesian Workflow &rarr;
        </Link>
      </p>
    </div>
  );
}

interface HeavyTailLoACalloutProps {
  /** Extra classes for placement spacing. */
  className?: string;
}

/**
 * Calm reminder near Normal ±1.96σ LoA summaries to inspect excess kurtosis
 * and sensor dropouts (agreekit Case Study 3 / PhysioNet BIDMC findings).
 */
export function HeavyTailLoACallout({ className = '' }: HeavyTailLoACalloutProps) {
  return (
    <div
      role="note"
      aria-label="Heavy-tail and artifact diagnostic check"
      className={`flex items-start gap-2.5 rounded-lg border border-hairline bg-surface/60 px-3.5 py-2.5 text-xs leading-relaxed ${className}`}
    >
      <Info size={14} className="mt-0.5 shrink-0 text-series-1" aria-hidden />
      <p className="text-ink-secondary">
        <strong className="font-medium text-ink">Heavy-tail / artifact check:</strong> Inspect
        excess kurtosis and sensor dropouts before publishing{' '}
        <span className="tabular font-mono text-ink">±1.96σ</span> LoA (PhysioNet{' '}
        <code className="font-mono text-ink">BIDMC</code>:{' '}
        <span className="tabular font-mono text-ink">ν = 1.46</span>,{' '}
        <span className="tabular font-mono text-ink">ΔELPD = +1,069</span> for Student-t over
        Normal).{' '}
        <Link
          to="/academy/bayesian-workflow"
          className="font-medium text-series-1 underline underline-offset-2 hover:opacity-80"
        >
          Bayesian Workflow &rarr;
        </Link>
      </p>
    </div>
  );
}
