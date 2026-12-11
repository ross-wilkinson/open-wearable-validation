import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  Copy,
  Database,
  ExternalLink,
  ShieldCheck,
  Sliders,
  Terminal,
} from 'lucide-react';
import { AgreekitLogo } from '../components/brand/AgreekitLogo.tsx';
import { REFERENCE_CATALOG_LISTED } from '../config/features.ts';

const HERO_EDGE_FADE_MASK: React.CSSProperties = {
  maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
};

interface SubToolPill {
  label: string;
  to: string;
}

const PROTOCOL_SUBTOOLS: SubToolPill[] = [
  { label: 'Sample Size', to: '/agreement' },
  { label: 'Rep. Measures', to: '/repeated-measures' },
  { label: 'Precision', to: '/precision' },
  { label: 'Recruitment', to: '/demographics' },
  { label: 'Timeline', to: '/timeline' },
];

const REPORT_SUBTOOLS: SubToolPill[] = [
  { label: 'Report Workbench', to: '/report-studio' },
  { label: 'Pass by Chance?', to: '/chance-kpi' },
  { label: 'Effect Size', to: '/effect-size' },
];

/* ============================================================================
 * 1. COMPACT CINEMATIC HERO VISUAL: RAW GLOWING PPG & ECG TRACES
 * ============================================================================ */
function HeroVisualSignpost() {
  const uid = useId().replace(/:/g, '');
  const ppgGlowId = `ppg-glow-${uid}`;
  const ecgGlowId = `ecg-glow-${uid}`;
  const peakGlowId = `peak-glow-${uid}`;
  const ppgAreaId = `ppg-area-${uid}`;

  const ecgPeaks = [150, 320, 490, 660, 830];
  const ppgPeaks = [188, 358, 528, 698, 868];

  const ppgPathSegments: string[] = [
    'M 0 100 C 12 100, 18 28, 28 28 C 39 28, 46 63, 54 64 C 61 65, 66 63, 74 68 C 96 80, 132 100, 158 100',
  ];
  for (let i = 0; i < ppgPeaks.length; i++) {
    const p = ppgPeaks[i]!;
    const nextFoot = i < ppgPeaks.length - 1 ? ecgPeaks[i + 1]! + 8 : 960;
    if (i < ppgPeaks.length - 1) {
      ppgPathSegments.push(
        `C ${p - 20} 100, ${p - 12} 28, ${p} 28`,
        `C ${p + 11} 28, ${p + 18} 63, ${p + 26} 64`,
        `C ${p + 33} 65, ${p + 38} 63, ${p + 46} 68`,
        `C ${p + 68} 80, ${nextFoot - 28} 100, ${nextFoot} 100`,
      );
    } else {
      ppgPathSegments.push(
        `C ${p - 20} 100, ${p - 12} 28, ${p} 28`,
        `C ${p + 11} 28, ${p + 18} 63, ${p + 26} 64`,
        `C ${p + 40} 66, ${p + 65} 92, 960 98`,
      );
    }
  }
  const ppgWavePath = ppgPathSegments.join(' ');
  const ppgAreaPath = `${ppgWavePath} L 960 108 L 0 108 Z`;

  const ecgPathSegments: string[] = [
    'M 0 180 L 14 180 C 20 180, 26 154, 35 154 C 44 154, 48 180, 56 180',
  ];
  for (const r of ecgPeaks) {
    ecgPathSegments.push(
      `L ${r - 38} 180`,
      `C ${r - 33} 180, ${r - 31} 169, ${r - 26} 169`,
      `C ${r - 21} 169, ${r - 19} 180, ${r - 14} 180`,
      `L ${r - 7} 180`,
      `L ${r - 3.5} 188`,
      `L ${r} 118`,
      `L ${r + 5} 200`,
      `L ${r + 11} 180`,
      `C ${r + 19} 180, ${r + 25} 154, ${r + 34} 154`,
      `C ${r + 43} 154, ${r + 47} 180, ${r + 55} 180`,
    );
  }
  ecgPathSegments.push('L 960 180');
  const ecgWavePath = ecgPathSegments.join(' ');

  return (
    <div className="relative mx-auto w-full max-w-4xl select-none">
      <div
        className="pointer-events-none absolute inset-x-16 top-1 h-24 rounded-full bg-gradient-to-r from-sky-500/10 via-cyan-500/8 to-emerald-500/10 blur-2xl"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 960 212"
        style={HERO_EDGE_FADE_MASK}
        className="relative mx-auto block h-20 w-full overflow-visible sm:h-28"
        role="img"
        aria-label="Stacked physiological waveform comparison showing Optical PPG systolic peaks delayed relative to 3-Lead ECG R-peaks"
      >
        <defs>
          <filter id={ppgGlowId} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id={ecgGlowId} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id={peakGlowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <linearGradient id={ppgAreaId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        <path d={ppgAreaPath} fill={`url(#${ppgAreaId})`} />
        <path
          d={ppgWavePath}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${ppgGlowId})`}
        />

        <path
          d={ecgWavePath}
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${ecgGlowId})`}
        />

        {ppgPeaks.map((px) => (
          <g key={`ppg-dot-${px}`} filter={`url(#${peakGlowId})`}>
            <circle cx={px} cy={28} r="7" fill="#f43f5e" fillOpacity="0.28" />
            <circle cx={px} cy={28} r="4.25" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.2" />
          </g>
        ))}

        {ecgPeaks.map((rx) => (
          <g key={`ecg-dot-${rx}`} filter={`url(#${peakGlowId})`}>
            <circle cx={rx} cy={118} r="7" fill="#f43f5e" fillOpacity="0.28" />
            <circle cx={rx} cy={118} r="4.25" fill="#f43f5e" stroke="#fecdd3" strokeWidth="1.2" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 2. MAIN HOMEPAGE: 7-PILLAR LIFECYCLE ROUTING HUB (ZERO CALCULATORS ON /)
 * ============================================================================ */
export default function HomePage() {
  const [copiedPip, setCopiedPip] = useState(false);

  function handleCopyPip() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('pip install agreekit');
      setCopiedPip(true);
      setTimeout(() => setCopiedPip(false), 2000);
    }
  }

  return (
    <div className="relative flex flex-col gap-6 py-1 sm:py-2">
      {/* =====================================================================
          HERO: TIGHT VERTICAL CADENCE + BALANCED ROUTING CTAS
          ===================================================================== */}
      <section className="space-y-3 border-b border-hairline pb-5 sm:pb-6">
        <div className="mx-auto max-w-4xl space-y-2.5 text-center">
          <h1 className="mx-auto max-w-4xl text-3xl font-extrabold leading-[1.06] tracking-[-0.035em] text-ink sm:text-5xl lg:text-6xl">
            Validate Wearable Sensors <br className="hidden sm:inline" />
            &amp;{' '}
            <span className="bg-gradient-to-r from-sky-500 via-emerald-500 to-indigo-500 bg-clip-text text-transparent dark:from-sky-400 dark:via-emerald-400 dark:to-indigo-400">
              Health Algorithms.
            </span>
          </h1>

          <p className="mx-auto max-w-3xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            Purpose-built tools for sensor engineers, researchers, and data scientists validating
            physiological algorithms and wearable biosensors. Plan clinical protocols, calculate
            defensible sample sizes, evaluate performance against reference standards, and decide
            launch readiness locally in your browser.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <Link
              to="/protocol-studio"
              className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-bold text-plane shadow-xs transition-opacity hover:opacity-90 sm:text-sm"
            >
              <span>Plan a Study &rarr;</span>
            </Link>

            <Link
              to="/report-studio"
              className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink/30 sm:text-sm"
            >
              <span>Report Studio</span>
            </Link>

            <Link
              to="/academy"
              className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink/30 sm:text-sm"
            >
              <span>Validation Academy</span>
            </Link>

            <button
              type="button"
              onClick={handleCopyPip}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#27272a] bg-[#090d16] px-3.5 py-2 font-mono text-xs text-zinc-300 transition-colors hover:border-zinc-500 sm:text-sm"
            >
              <Terminal size={13} className="shrink-0 text-amber-400" aria-hidden="true" />
              <span className="font-semibold text-white">$ pip install agreekit</span>
              {copiedPip ? (
                <Check size={13} className="text-emerald-400" aria-label="Copied" />
              ) : (
                <Copy
                  size={13}
                  className="text-zinc-500 transition-colors group-hover:text-zinc-300"
                  aria-hidden="true"
                />
              )}
            </button>

            <a
              href="https://github.com/ross-wilkinson/open-wearable-validation"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:text-ink"
            >
              <span>GitHub</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
        </div>

        <HeroVisualSignpost />
      </section>

      {/* =====================================================================
          7-PILLAR LIFECYCLE BENTO GRID
          Row 1: 2 wide anchor cards (Core Clinical Workflow)
          Row 2: 2 medium cards (Grounding & Standards)
          Row 3: 3 compact cards (Learn, Audit & Automate)
          ===================================================================== */}
      <section aria-label="Validation Lifecycle Hub" className="space-y-4">
        {/* ROW 1: 2 WIDE ANCHOR CARDS */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* PILLAR 01: PROTOCOL STUDIO */}
          <article className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-5 shadow-2xs transition-all hover:border-sky-500/45 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    <Sliders size={12} aria-hidden="true" />
                    <span>01 &middot; Protocol Studio</span>
                  </span>
                </div>
                <h2 className="text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400 sm:text-xl">
                  <Link
                    to="/protocol-studio"
                    className="after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    Design your validation study
                  </Link>
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  Size clinical cohorts for Limits of Agreement, isolate repeated-measures
                  variance, enforce demographic quotas, and model timeline risk.
                </p>
              </div>

              {/* Compact LoA decay sparkline */}
              <div className="hidden shrink-0 rounded-xl border border-hairline bg-plane px-2.5 py-2 sm:block">
                <svg viewBox="0 0 88 32" className="h-7 w-20" aria-hidden="true">
                  <path
                    d="M 2 4 C 22 18, 46 24, 86 27"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="36"
                    y1="2"
                    x2="36"
                    y2="30"
                    stroke="#0ea5e9"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                  <circle cx="36" cy="20" r="3" fill="#38bdf8" />
                </svg>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-1.5 border-t border-hairline pt-3">
              {PROTOCOL_SUBTOOLS.map((tool) => (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="rounded-full border border-hairline bg-plane px-2.5 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-sky-500/40 hover:text-ink"
                >
                  {tool.label}
                </Link>
              ))}
            </div>
          </article>

          {/* PILLAR 02: REPORT STUDIO */}
          <article className="group relative flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-5 shadow-2xs transition-all hover:border-emerald-500/45 hover:shadow-md">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    <BarChart3 size={12} aria-hidden="true" />
                    <span>02 &middot; Report Studio</span>
                  </span>
                </div>
                <h2 className="text-lg font-bold tracking-tight text-ink transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-400 sm:text-xl">
                  <Link
                    to="/report-studio/overview"
                    className="after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    Evaluate launch readiness
                  </Link>
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  Synthesize validation accuracy into 2&times;2 equivalence decision gates,
                  permutation null audits, and exact effect-size intervals.
                </p>
              </div>

              {/* Compact 2x2 GO / NO GO badge */}
              <div
                className="hidden shrink-0 grid-cols-2 gap-1 rounded-xl border border-hairline bg-plane p-1.5 font-mono text-[9px] font-bold sm:grid"
                aria-hidden="true"
              >
                <span className="rounded bg-ink/5 px-1.5 py-0.5 text-ink-muted">PAR</span>
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-600 dark:text-emerald-400">
                  GO
                </span>
                <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-600 dark:text-rose-400">
                  NO
                </span>
                <span className="rounded bg-ink/5 px-1.5 py-0.5 text-ink-muted">STD</span>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-1.5 border-t border-hairline pt-3">
              {REPORT_SUBTOOLS.map((tool) => (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="rounded-full border border-hairline bg-plane px-2.5 py-1 text-[11px] font-medium text-ink-secondary transition-colors hover:border-emerald-500/40 hover:text-ink"
                >
                  {tool.label}
                </Link>
              ))}
            </div>
          </article>
        </div>

        {/* ROW 2: 2 MEDIUM CARDS (GROUNDING & STANDARDS) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* PILLAR 03: REFERENCE DEVICE CATALOG */}
          {REFERENCE_CATALOG_LISTED && (
            <article className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-surface p-5 shadow-2xs transition-all hover:border-amber-500/45 hover:shadow-md">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    <ShieldCheck size={12} aria-hidden="true" />
                    <span>03 &middot; Reference Device Catalog</span>
                  </span>
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    12 Verified Gold-Standard &middot; Silver &amp; Bronze in progress
                  </span>
                </div>
                <h2 className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-amber-600 dark:group-hover:text-amber-400 sm:text-lg">
                  <Link
                    to="/reference-device-catalog"
                    className="after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    Evaluate clinical reference standards
                  </Link>
                </h2>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Compare clinical criterion instruments across 12 biometric domains and quantify
                  sample-size inflation from comparator noise.
                </p>
              </div>

              <div className="relative z-10 flex items-center justify-between border-t border-hairline pt-2.5">
                <Link
                  to="/reference-devices"
                  className="inline-flex items-center gap-1 rounded-full border border-hairline bg-plane px-3 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-amber-500/40"
                >
                  <span>Browse catalog</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </Link>
                <span className="font-mono text-[11px] text-ink-muted">12 Domains</span>
              </div>
            </article>
          )}

          {/* PILLAR 04: HEALTH DATA CATALOG */}
          <article className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-surface p-5 shadow-2xs transition-all hover:border-sky-500/45 hover:shadow-md">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  <Database size={12} aria-hidden="true" />
                  <span>04 &middot; Health Data Catalog</span>
                </span>
                <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                  CDC NHANES &amp; SCIN Cohorts
                </span>
              </div>
              <h2 className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-sky-600 dark:group-hover:text-sky-400 sm:text-lg">
                <Link
                  to="/health-data-distributions"
                  className="after:absolute after:inset-0 focus-visible:outline-none"
                >
                  Ground your protocol in population data
                </Link>
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Inspect normative physiological distributions across age, sex, and skin tone cohorts
                before setting acceptance gates.
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-hairline pt-2.5 font-mono text-[11px] text-ink-muted">
              <span>P5 &middot; Median &middot; P95 Baselines</span>
              <ArrowUpRight
                size={14}
                className="text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-500"
                aria-hidden="true"
              />
            </div>
          </article>
        </div>

        {/* ROW 3: 3 COMPACT CARDS (LEARN, AUDIT & AUTOMATE) */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* PILLAR 05: VALIDATION ACADEMY */}
          <article className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-surface p-4 shadow-2xs transition-all hover:border-indigo-500/45 hover:shadow-md">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  <BookOpen size={12} aria-hidden="true" />
                  <span>05 &middot; Validation Academy</span>
                </span>
              </div>
              <span className="inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                8-Module PulseBand 2 + Rubin LSST
              </span>
              <h2 className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                <Link
                  to="/academy"
                  className="after:absolute after:inset-0 focus-visible:outline-none"
                >
                  Learn wearable validation hands-on
                </Link>
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Follow PulseBand 2 and astronomical cal/val case studies from bench prototyping to
                lifecycle audits.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-hairline pt-2 font-mono text-[11px] text-ink-muted">
              <span>Interactive Curriculum</span>
              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-500"
                aria-hidden="true"
              />
            </div>
          </article>

          {/* PILLAR 06: PITFALL EXPLORER */}
          <article className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-surface p-4 shadow-2xs transition-all hover:border-rose-500/45 hover:shadow-md">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <AlertTriangle size={12} aria-hidden="true" />
                  <span>06 &middot; Pitfall Explorer</span>
                </span>
              </div>
              <span className="inline-block rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                RMSE/MAE, ICC, N=5 Traps
              </span>
              <h2 className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-rose-600 dark:group-hover:text-rose-400">
                <Link
                  to="/explainers"
                  className="after:absolute after:inset-0 focus-visible:outline-none"
                >
                  Avoid costly statistical pitfalls
                </Link>
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                See why standard correlation, pooled rows, and tiny screens fail on paired wearable
                sensor data.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-hairline pt-2 font-mono text-[11px] text-ink-muted">
              <span>Interactive Explainers</span>
              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-rose-500"
                aria-hidden="true"
              />
            </div>
          </article>

          {/* PILLAR 07: AGREEKIT */}
          <article className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-surface p-4 shadow-2xs transition-all hover:border-amber-500/45 hover:shadow-md">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <AgreekitLogo size={13} />
                  <span>07 &middot; agreekit</span>
                </span>
              </div>
              <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                Python Engine &amp; MCP Server
              </span>
              <h2 className="text-base font-bold tracking-tight text-ink transition-colors group-hover:text-amber-600 dark:group-hover:text-amber-400">
                <Link
                  to="/agreekit"
                  className="after:absolute after:inset-0 focus-visible:outline-none"
                >
                  Execute agreement analyses in Python
                </Link>
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Run exact Bland-Altman decompositions, bootstrap intervals, and non-inferiority
                tests in Python or via MCP.
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-hairline pt-2 font-mono text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Activity size={11} aria-hidden="true" />
                pip install agreekit
              </span>
              <ArrowUpRight
                size={13}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-500"
                aria-hidden="true"
              />
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
