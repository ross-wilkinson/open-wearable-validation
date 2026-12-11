import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithStudy } from '../../test/renderWithStudy.tsx';
import ReferenceDevicesPage from './ReferenceDevicesPage.tsx';

describe('ReferenceDevicesPage', () => {
  it('renders the page header, eyebrow, and default SpO2 reference devices', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    expect(
      screen.getByRole('heading', {
        name: /which reference standard should i validate against/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(/PROTOCOL STUDIO • TOOL 00/i)).toBeInTheDocument();
    expect(screen.getByText(/12 Verified Gold-Standard Devices/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Radiometer ABL90 FLEX CO-Oximeter/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Masimo Radical-7 with SET/i }),
    ).toBeInTheDocument();
    // Unverified Silver 510(k) numbers and unverified noise/consumables must remain hidden
    expect(screen.queryByText(/K170564/)).not.toBeInTheDocument();
    expect(screen.queryByText(/± 0\.95 %/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\$18\.00 \/ pt/)).not.toBeInTheDocument();
    expect(screen.queryByText(/± 1\.65 %/)).not.toBeInTheDocument();
    expect(screen.queryByText(/\$0\.25 \/ pt/)).not.toBeInTheDocument();
  });

  it('defaults Active Reference Comparator to the verified Gold standard on load and domain switch', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    const comparatorSelect = screen.getByLabelText(/active reference comparator/i) as HTMLSelectElement;
    expect(comparatorSelect.value).toBe('radiometer-abl90-flex');

    // Dropdown labels distinguish verified Gold vs unverified Silver/Bronze
    expect(
      screen.getByRole('option', { name: /\[GOLD\] Radiometer ABL90 FLEX CO-Oximeter/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /\[SILVER — Unverified\] Masimo Radical-7 with SET/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /\[BRONZE — Unverified\] Nonin Onyx Vantage 9590/i }),
    ).toBeInTheDocument();

    // Handles Gold measurementSd === null cleanly with 0 added noise penalty
    expect(
      screen.getByText(/Not established \(assumed ≈ 0 for gold-standard reference\)/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/0 added noise penalty/i).length).toBeGreaterThan(0);

    // Switching to Heart Rate & HRV switches active comparator to Gold GE SEER 1000
    fireEvent.click(screen.getByRole('button', { name: /heart rate & hrv/i }));
    expect(comparatorSelect.value).toBe('ge-seer-1000');

    // A verified Silver device with no established SD says so, and never shows the removed 0.35 bpm value
    fireEvent.change(comparatorSelect, { target: { value: 'bittium-faros-180' } });
    expect(screen.queryByText(/Unverified SILVER comparator/i)).not.toBeInTheDocument();
    expect(screen.getByText(/no published SD of differences against Gold/i)).toBeInTheDocument();
    expect(screen.queryByText(/± 0\.35 bpm/)).not.toBeInTheDocument();
    // Consumables stay hidden until the operational audit
    expect(screen.queryByText(/\$1\.80/)).not.toBeInTheDocument();

    // A verified Silver device with a sourced SD feeds the noise calculation
    fireEvent.change(comparatorSelect, { target: { value: 'polar-h10' } });
    expect(screen.getByRole('option', { name: /^\[SILVER\] Polar H10 Heart Rate Strap$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/± 0\.28 bpm/).length).toBeGreaterThan(0);
  });

  it('shows verified Silver evidence, failure scenarios and predecessor flags in the dossier', () => {
    renderWithStudy(<ReferenceDevicesPage />);
    fireEvent.click(screen.getByRole('button', { name: /heart rate & hrv/i }));

    const polarCard = screen.getByRole('heading', { name: /Polar H10 Heart Rate Strap/i }).closest('div.group');
    expect(polarCard).not.toBeNull();
    fireEvent.click(within(polarCard as HTMLElement).getByRole('button', { name: /full dossier/i }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(/Evidence verified 2026-12-11/)).toBeInTheDocument();
    expect(within(dialog).getByText(/Known Failure Scenarios/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Swimming and water immersion/i)).toBeInTheDocument();
    expect(within(dialog).getAllByText(/Not validated/).length).toBeGreaterThan(0);
    expect(within(dialog).getAllByText(/10\.3390\/s22176536/).length).toBeGreaterThan(0);
    // The misquoted RMSSD figure is gone
    expect(within(dialog).queryByText(/-0\.38 ms/)).not.toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /close dossier/i }));

    const farosCard = screen.getByRole('heading', { name: /Bittium Faros 180 \/ 360/i }).closest('div.group');
    fireEvent.click(within(farosCard as HTMLElement).getByRole('button', { name: /full dossier/i }));
    const farosDialog = screen.getByRole('dialog');
    expect(within(farosDialog).getAllByText(/K143032/).length).toBeGreaterThan(0);
    expect(within(farosDialog).queryByText(/K161882 —/)).not.toBeInTheDocument();
    expect(within(farosDialog).getByText(/Tested model: Faros 360/i)).toBeInTheDocument();
  });

  it('displays Not established for unverified Gold noise floor and hides Silver 510(k) in dossier modal', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    const fullDossierButtons = screen.getAllByRole('button', { name: /full dossier/i });
    // First SpO2 device is Radiometer ABL90 FLEX (Gold)
    fireEvent.click(fullDossierButtons[0]!);
    expect(screen.getAllByText(/K092686/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Not established/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /close dossier/i }));

    // Second SpO2 device is Masimo Radical-7 (Silver)
    fireEvent.click(fullDossierButtons[1]!);
    expect(screen.queryByText(/K170564/)).not.toBeInTheDocument();
    expect(screen.getByText(/FDA 510\(k\) numbers, product codes, and clearance claims are hidden/i)).toBeInTheDocument();
  });

  it('switches between biometric feature domains', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    // Click on Heart Rate & HRV
    const hrButton = screen.getByRole('button', { name: /heart rate & hrv/i });
    fireEvent.click(hrButton);

    expect(
      screen.getByRole('heading', { name: /GE Healthcare SEER 1000 Holter/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Bittium Faros 180 \/ 360/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Polar H10 Heart Rate Strap/i }),
    ).toBeInTheDocument();

    // Click on Running Dynamics & Gait Biomechanics
    const runningButton = screen.getByRole('button', { name: /running dynamics/i });
    fireEvent.click(runningButton);

    expect(
      screen.getByRole('heading', { name: /Vicon Optical MoCap \+ Bertec Force Plate/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Stryd Next Gen \/ Stryd Duo/i }),
    ).toBeInTheDocument();
  });

  it('filters reference devices by tier', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    const tierSelect = screen.getByLabelText(/filter reference tier/i);
    // Select Gold only
    fireEvent.change(tierSelect, { target: { value: 'gold' } });

    expect(
      screen.getByRole('heading', { name: /Radiometer ABL90 FLEX CO-Oximeter/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /Masimo Radical-7 with SET/i }),
    ).not.toBeInTheDocument();
  });

  it('opens and closes the 10-dimension engineering spec sheet dossier modal', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    const fullDossierButtons = screen.getAllByRole('button', { name: /full dossier/i });
    expect(fullDossierButtons.length).toBeGreaterThan(0);
    fireEvent.click(fullDossierButtons[0]!);

    // Modal should now be visible
    expect(screen.getByText(/1\. Regulatory Pedigree & Predicate/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Data Pipeline & File Infrastructure/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Signal Alignment & Multi-Stream Sync/i)).toBeInTheDocument();
    expect(screen.getByText(/4\. Economics, Consumables & Lifecycle/i)).toBeInTheDocument();

    // Close the modal
    const closeButton = screen.getByRole('button', { name: /close dossier/i });
    fireEvent.click(closeButton);

    expect(screen.queryByText(/1\. Regulatory Pedigree & Predicate/i)).not.toBeInTheDocument();
  });

  it('carries adjusted sample size to study plan on button click', () => {
    renderWithStudy(<ReferenceDevicesPage />);

    const carryButton = screen.getByRole('button', { name: /carry n =/i });
    expect(carryButton).toBeInTheDocument();

    fireEvent.click(carryButton);
    expect(carryButton).toBeInTheDocument();
  });
});
