import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AUTHOR } from '../../content/author.ts';

interface FooterProject {
  name: string;
  desc: string;
  href: string;
  icon: ReactNode;
}

const OTHER_PROJECTS: FooterProject[] = [
  {
    name: 'Ross Wilkinson — Portfolio',
    desc: 'Applied physiology, wearables, and simulation tools',
    href: 'https://ross-wilkinson.github.io/',
    icon: (
      <svg
        className="h-6 w-6 shrink-0 rounded-[6px] ring-1 ring-black/10 dark:ring-white/15"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#1D1D1F" />
        <path
          d="M6 17h4.5l2.5-6 4 11 3-7 2 2H26"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Cadence-Lock Explorer',
    desc: '40 runs comparing wrist HR, ECG, and cadence',
    href: 'https://ross-wilkinson.github.io/cadence-lock-investigator/',
    icon: (
      <svg
        className="h-6 w-6 shrink-0 rounded-[6px] ring-1 ring-black/10 dark:ring-white/15"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#1D1D1F" />
        <path
          d="M5 18h4.5l2.5-7 3.5 11 3-8 2.5 4H27"
          fill="none"
          stroke="#FF375F"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23.5" cy="10.5" r="2.5" fill="#FF9F0A" />
      </svg>
    ),
  },
  {
    name: 'Tour de France Simulator',
    desc: '126 stages across 2022–2027 start lists',
    href: 'https://ross-wilkinson.github.io/cycling-sim/#/tour',
    icon: (
      <svg
        className="h-6 w-6 shrink-0 rounded-[6px] ring-1 ring-black/10 dark:ring-white/15"
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="9" fill="#111318" />
        <path
          d="M5 26L14.5 11.5L20 19.5L24.5 13.5L31 26H5Z"
          fill="#EAB308"
          fillOpacity="0.22"
          stroke="#EAB308"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="14.5" cy="11.5" r="2.2" fill="#FACC15" />
      </svg>
    ),
  },
  {
    name: 'HYROX Conditioning Method',
    desc: 'Zones, 4×4 intervals, race splits, and MDC95',
    href: 'https://ross-wilkinson.github.io/hyrox-method/',
    icon: (
      <svg
        className="h-6 w-6 shrink-0 rounded-[6px] ring-1 ring-black/10 dark:ring-white/15"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#5C800F" />
        <rect x="6" y="15" width="3.5" height="11" rx="1.5" fill="#FFFFFF" />
        <rect x="11.5" y="8" width="3.5" height="18" rx="1.5" fill="#FFFFFF" />
        <rect x="17" y="8" width="3.5" height="18" rx="1.5" fill="#FFFFFF" />
        <rect x="22.5" y="12" width="3.5" height="14" rx="1.5" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    name: 'Field Physiology Labs',
    desc: 'Six study-abroad wearable labs and O2 calculator',
    href: 'https://ross-wilkinson.github.io/field-physiology-labs/',
    icon: (
      <svg
        className="h-6 w-6 shrink-0 rounded-[6px] ring-1 ring-black/10 dark:ring-white/15"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#661D9D" />
        <path
          d="M5 23L13 11l5 7 3.5-4.5L27 23H5Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <circle cx="22.5" cy="9.5" r="2" fill="#E9D5FF" />
      </svg>
    ),
  },
  {
    name: 'Commodity Risk Report',
    desc: 'Empirical tail-risk checks on nine futures',
    href: 'https://ross-wilkinson.github.io/commodity-risk-report/',
    icon: (
      <svg
        className="h-6 w-6 shrink-0 rounded-[6px] ring-1 ring-black/10 dark:ring-white/15"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="8" fill="#111318" />
        <path
          d="M5 24C11 23 16 17 20 11c2-3 4.5-4 7-4"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M5 24C12 24 17 20 22 15c2-2 3.5-2.5 5-2.5"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="2.5 2"
        />
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-hairline bg-surface/50" aria-labelledby="other-projects-heading">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-7 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4 text-xs text-ink-muted">
          <p>
            Built by{' '}
            <a
              href={AUTHOR.scholarUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-ink-secondary underline underline-offset-2 hover:text-ink"
            >
              {AUTHOR.name}
            </a>{' '}
            (ex-Google Research Scientist) &bull; 100% Local Browser Execution &bull; Zero Telemetry
          </p>
          <Link to="/about" className="font-medium text-ink-secondary hover:text-ink">
            About &amp; rationale &rarr;
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p id="other-projects-heading" className="text-[13px] font-semibold text-ink">
              Other projects
            </p>
            <p className="text-xs text-ink-muted">
              More interactive tools from{' '}
              <a
                href="https://ross-wilkinson.github.io/"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-series-1 hover:underline"
              >
                my portfolio
              </a>
              .
            </p>
          </div>

          <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr">
            {OTHER_PROJECTS.map((project) => (
              <li key={project.href} className="flex">
                <a
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-full w-full items-center gap-3 rounded-2xl border border-hairline bg-plane px-3.5 py-2.5 transition-colors hover:border-series-1/50"
                >
                  {project.icon}
                  <span className="min-w-0 flex flex-col gap-0.5">
                    <span className="truncate text-[13px] font-semibold leading-tight text-ink">
                      {project.name}
                    </span>
                    <span className="truncate text-[11.5px] leading-snug text-ink-muted">
                      {project.desc}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
