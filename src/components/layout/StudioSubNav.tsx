import { Link, useLocation } from 'react-router-dom';
import { REFERENCE_CATALOG_LISTED } from '../../config/features.ts';

interface StudioPill {
  label: string;
  to: string;
  matchPaths?: string[];
}

const PROTOCOL_PILLS: StudioPill[] = [
  { label: 'Overview', to: '/protocol-studio', matchPaths: ['/protocol-studio', '/protocol'] },
  ...(REFERENCE_CATALOG_LISTED
    ? [
        {
          label: 'Reference Standards',
          to: '/reference-devices',
          matchPaths: ['/reference-devices', '/protocol/reference-devices'],
        },
      ]
    : []),
  { label: 'Sample Size', to: '/agreement' },
  { label: 'Rep. Measures', to: '/repeated-measures' },
  { label: 'Precision', to: '/precision' },
  { label: 'Recruitment', to: '/demographics' },
  { label: 'Timeline', to: '/timeline' },
];

const REPORT_PILLS: StudioPill[] = [
  {
    label: 'Overview',
    to: '/report-studio/overview',
    matchPaths: ['/report-studio/overview', '/report-studio-overview', '/report-overview'],
  },
  { label: 'Report Workbench', to: '/report-studio' },
  { label: 'Pass by Chance?', to: '/chance-kpi' },
  { label: 'Effect Size', to: '/effect-size' },
];

function matchesAny(pathname: string, pill: StudioPill): boolean {
  const candidates = pill.matchPaths ?? [pill.to];
  return candidates.includes(pathname);
}

/**
 * Slim horizontal pill bar displayed directly below NavBar on Protocol Studio
 * and Report Studio routes so desktop and touch users can switch sibling tools
 * in one click without relying on hover dropdowns.
 */
export default function StudioSubNav() {
  const { pathname } = useLocation();

  const isProtocol = PROTOCOL_PILLS.some((pill) => matchesAny(pathname, pill));
  const isReport = !isProtocol && REPORT_PILLS.some((pill) => matchesAny(pathname, pill));

  if (!isProtocol && !isReport) {
    return null;
  }

  const studioLabel = isProtocol ? 'Protocol Studio' : 'Report Studio';
  const pills = isProtocol ? PROTOCOL_PILLS : REPORT_PILLS;

  return (
    <nav
      aria-label={`${studioLabel} tools`}
      className="border-b border-hairline bg-surface/75 backdrop-blur-xs"
    >
      <div className="mx-auto flex w-full max-w-6xl items-center gap-1.5 overflow-x-auto whitespace-nowrap px-4 py-2 sm:px-6">
        <span className="mr-1 shrink-0 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted">
          {studioLabel}
        </span>
        {pills.map((pill) => {
          const active = matchesAny(pathname, pill);
          return (
            <Link
              key={pill.to}
              to={pill.to}
              aria-current={active ? 'page' : undefined}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition-colors ${
                active
                  ? 'border-ink bg-ink font-semibold text-plane shadow-2xs'
                  : 'border-hairline bg-plane text-ink-secondary hover:border-ink/30 hover:text-ink'
              }`}
            >
              {pill.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
