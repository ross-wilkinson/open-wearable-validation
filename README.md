<div align="center">

<h1>Open Wearable Validation</h1>

<p><strong>Measure Ground Truth. Validate With Confidence.</strong> — Client-side agreement statistics, study sizing, and FDA-ready validation reporting for wearable sensors &amp; health algorithms.</p>

<p>
  <a href="https://openwearablevalidation.org"><img src="https://img.shields.io/badge/Live_App-openwearablevalidation.org-0071E3?style=flat-square" alt="Live App" /></a>
  <img src="https://img.shields.io/badge/React_19_%C2%B7_TypeScript-Vite_8-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19 · TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Stats_Core-SciPy_Verified-3776AB?style=flat-square&logo=python&logoColor=white" alt="SciPy-Verified Stats Core" />
  <img src="https://img.shields.io/badge/Tests-48_suites_%C2%B7_460_passing-10B981?style=flat-square" alt="48 test suites, 460 passing" />
</p>

<a href="https://openwearablevalidation.org">
  <img src="docs/assets/app-hero.png" alt="Open Wearable Validation — Validate Wearable Sensors &amp; Health Algorithms" width="100%" />
</a>

</div>

G\*Power and classical power calculators cover *t*-tests and ANOVA and stop there. Wearable validation runs on **agreement** statistics — bias, limits of agreement, variance decomposition, percentile error, and non-inferiority margins — and **Open Wearable Validation** is the free, open-source suite built around them. Everything runs **100% client-side**: no data is uploaded, stored, or sent anywhere.

## What's Inside

### The 4 Pillars

1. **[The Validation Academy](https://openwearablevalidation.org/academy)** (`/academy`) — Interactive Wearable Validation Studios:
   - **Learning Studio**: Meridian PulseBand 2 case study following an 8-module product journey from prototyping to multi-year audits.
   - **Protocol Studio**: Study design, limits-of-agreement precision, repeated-measures ANOVA, demographic quota planning, and Monte Carlo timelines.
   - **Report Studio**: Decision scorecards, Bland-Altman agreement with subject clusters, absolute error survival distributions, and bivariate launch planes.
   - **Pitfall Explorer**: Statistical hazard explainers covering RMSE/MAE distortion, Agreement vs. ICC, and $N=5$ sniff-test traps.
2. **[agreekit](https://openwearablevalidation.org/agreekit)** (`/agreekit`) — Python agreement engine, CLI, and MCP server for exact limits of agreement, Bland-Altman variance decomposition, and paired non-inferiority testing.
3. **[Health Data Catalog](https://openwearablevalidation.org/health-data-distributions)** (`/health-data-distributions`) — Normative baseline population reference distributions from **CDC NHANES** and **SCIN** datasets across diverse demographics and health metrics.
4. **[Reference Device Catalog](https://openwearablevalidation.org/reference-device-catalog)** (`/reference-device-catalog`) — 10-dimension comparative dossiers across 12 biometric domains evaluating **FDA 510(k)** predicates, hardware synchronization triggers, and sample size inflation from reference noise.

### Interactive Protocol &amp; Analysis Modules

| Module | Live Route | Question It Answers |
| :--- | :--- | :--- |
| **Reference Standards** | [`/reference-devices`](https://openwearablevalidation.org/reference-devices) | Which clinical reference standard should I validate against? |
| **Sample Size (Agreement)** | [`/agreement`](https://openwearablevalidation.org/agreement) | How many participants do I need to prove agreement or non-inferiority? |
| **Repeated Measures** | [`/repeated-measures`](https://openwearablevalidation.org/repeated-measures) | How do I balance participants vs. replicates with clustered data? |
| **Precision vs. Sample Size** | [`/precision`](https://openwearablevalidation.org/precision) | At $n$ participants, how tightly is each reported quantity pinned down? |
| **Demographic Planner** | [`/demographics`](https://openwearablevalidation.org/demographics) | What quotas per sex, age band, and Fitzpatrick/Monk skin tone ensure reachability? |
| **Timeline Simulator** | [`/timeline`](https://openwearablevalidation.org/timeline) | How long will recruitment and data collection take (Monte Carlo simulation)? |
| **Effect Size Intervals** | [`/effect-size`](https://openwearablevalidation.org/effect-size) | What is the exact confidence interval for Cohen's $d$ using non-central $t$? |
| **Report Studio** | [`/report-studio`](https://openwearablevalidation.org/report-studio) | How do I synthesize findings into FDA-defensible scorecards and bivariate launch planes? |
| **Pass by Chance?** | [`/chance-kpi`](https://openwearablevalidation.org/chance-kpi) | Did our algorithms pass KPIs by chance due to narrow reference dynamic range? |

### How the Numbers Are Verified

The browser has no SciPy, so every statistical distribution — normal, Student's $t$, half-normal, Poisson, and non-central $t$ — is implemented from scratch in pure TypeScript under [`src/stats/`](src/stats). Hand-rolled special functions are verified against golden values generated from SciPy across thousands of grid points: `tools/generate_fixtures.py` emits those fixtures, and `tools/check_fixtures.py` verifies them in CI with pinned SciPy and NumPy versions to guarantee strict numerical reproducibility.

## Quick Start

```bash
npm install
npm run dev             # Start local Vite dev server
npm test                # Vitest suite (48 test suites, 460 tests)
npm run typecheck       # TypeScript strict typecheck (tsc -b --noEmit)
npm run lint            # ESLint 9 check
npm run build           # Production build (tsc -b && vite build)
npm run preview         # Preview production build locally
npm run fixtures        # Regenerate golden fixtures (Python + SciPy)
npm run fixtures:check  # Verify TypeScript core against golden fixtures
```

Deployed on **Vercel** with clean URLs (`base: '/'` in [`vite.config.ts`](vite.config.ts), SPA deep-link rewrites in [`vercel.json`](vercel.json), and `BrowserRouter` without hash fragments).

## Project Structure &amp; References

```text
├── src/
│   ├── app/           # Router, navigation configuration & persistent study-plan state
│   ├── components/    # Brand marks, PulseBand 2 hardware SVG, layout & shared method UI
│   ├── config/        # Brand tokens & feature flags
│   ├── content/       # Reference device dossiers, agreekit copy, author bio & citations
│   ├── modules/       # Academy, Protocol Studio, Report Studio & interactive calculators
│   ├── pages/         # Home, About, Explainers & pillar landing pages
│   ├── stats/         # Pure TypeScript distributions & SciPy golden __fixtures__/
│   ├── styles/        # Chart themes & design tokens
│   └── theme/         # Light/dark theme provider
├── tools/             # SciPy fixture generator/checker & reference catalog sync
├── docs/assets/       # README screenshots
├── vite.config.ts     # Vite + Vitest configuration (base: '/')
└── vercel.json        # Vercel SPA rewrite rules
```

### References &amp; Credits

- **Author**: Created by **[Ross D. Wilkinson, PhD](https://scholar.google.com/citations?user=y39yme4AAAAJ&hl=en)**, former Research Scientist at Google specializing in biometric algorithm validation for Pixel Watch, with multiple FDA 510(k) clearances.
- **Links**: [Live App (`openwearablevalidation.org`)](https://openwearablevalidation.org) · [GitHub Repository](https://github.com/ross-wilkinson/open-wearable-validation)
- **Population &amp; Regulatory Datasets**: CDC NHANES normative distributions, SCIN skin-tone reference distributions, and FDA 510(k) predicate dossiers.
- **Statistical &amp; Clinical Standards**:
  - Bland JM, Altman DG. *Statistical methods for assessing agreement between two methods of clinical measurement.* Lancet. 1986;327(8476):307–10. [doi:10.1016/S0140-6736(86)90837-8](https://doi.org/10.1016/S0140-6736(86)90837-8)
  - Bland JM, Altman DG. *Measuring agreement in method comparison studies.* Stat Methods Med Res. 1999;8(2):135–60. [doi:10.1177/096228029900800204](https://doi.org/10.1177/096228029900800204)
  - Bland JM, Altman DG. *Agreement between methods of measurement with multiple observations per individual.* J Biopharm Stat. 2007;17(4):571–82. [doi:10.1080/10543400701329422](https://doi.org/10.1080/10543400701329422)
  - Zou GY. *Confidence interval estimation for limits of agreement using paired data.* Stat Med. 2013;32(23):3985–4000. [doi:10.1002/sim.5735](https://doi.org/10.1002/sim.5735)
  - Preiss D, Fisher J. *A measure of confidence in Bland-Altman analysis for the interchangeability of two methods of measurement.* J Clin Monit Comput. 2008;22(4):257–59. [doi:10.1007/s10877-008-9127-y](https://doi.org/10.1007/s10877-008-9127-y)
  - Chow S-C, Wang H, Shao J. *Sample Size Calculations in Clinical Research.* 2nd ed. Boca Raton: Chapman &amp; Hall/CRC; 2007. Section 3.1.9.
  - Serfling RJ. *Approximation Theorems of Mathematical Statistics.* New York: Wiley; 1980. Section 2.3.3.
  - Cumming G, Finch S. *A primer on the understanding, use, and calculation of confidence intervals that are based on central and noncentral distributions.* Educ Psychol Meas. 2001;61(4):532–74. [doi:10.1177/0013164401614002](https://doi.org/10.1177/0013164401614002)
  - Steiger JH. *Beyond the F test: effect size confidence intervals and tests of close fit in the analysis of variance and contrast analysis.* Psychol Methods. 2004;9(2):164–82. [doi:10.1037/1082-989X.9.2.164](https://doi.org/10.1037/1082-989X.9.2.164)
  - Wilkinson RD, Mazzo MR, Feeney DF. *Rethinking the statistical analysis of neuromechanical data.* Exerc Sport Sci Rev. 2023;51(1):43–50. [doi:10.1249/JES.0000000000000308](https://doi.org/10.1249/JES.0000000000000308)
  - ISO 80601-2-61:2019 — *Medical electrical equipment — Particular requirements for basic safety and essential performance of pulse oximeter equipment.* [iso.org/standard/67963](https://www.iso.org/standard/67963.html)
  - ISO 81060-2:2018/Amd 1:2020 — *Non-invasive sphygmomanometers — Clinical investigation of intermittent automated measurement type.* [iso.org/standard/73339](https://www.iso.org/standard/73339.html)
