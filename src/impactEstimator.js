/**
 * PulmoWarn Transparent Assumptions-Based Impact Estimator & SROI Calculator
 * Public Health & Economic Projection Model (Illustrative — to be validated in a pilot)
 */

export class ImpactEstimator {
  constructor() {
    this.patientsCovered = 10000;       // Default cohort size
    this.baselineAdmissionsRate = 1.2;  // Average emergency admissions / exacerbations per patient per year
    this.reductionPercent = 35;         // Assumed reduction through early home sputum clearance
    this.costPerAdmissionInr = 150000;  // Default ₹1.5 Lakh (editable; to be replaced with a sourced figure)
    this.deviceCostPerPatientInr = '';  // Optional editable input
    this.sroiCostPerPatientInr = '';    // Device + subscription cost per patient (editable, blank-state default)
    this.deadweightPercent = 20;        // Default 20% deadweight adjustment (editable)
  }

  init(containerId = 'impact-estimator-container') {
    const container = document.getElementById(containerId);
    if (!container) return;

    this.patientsInput = document.getElementById('impact-input-patients');
    this.admissionsInput = document.getElementById('impact-input-admissions');
    this.reductionInput = document.getElementById('impact-input-reduction');
    this.costPerAdmInput = document.getElementById('impact-input-cost-admission');
    this.deviceCostInput = document.getElementById('impact-input-device-cost');

    this.patientsDisplay = document.getElementById('impact-val-patients');
    this.admissionsDisplay = document.getElementById('impact-val-admissions');
    this.reductionDisplay = document.getElementById('impact-val-reduction');

    this.avoidedEl = document.getElementById('impact-output-avoided');
    this.savingsEl = document.getElementById('impact-output-savings');
    this.netSavingsEl = document.getElementById('impact-output-net-wrap');
    this.netSavingsValEl = document.getElementById('impact-output-net');
    this.assumptionSummaryEl = document.getElementById('impact-assumption-summary');

    // SROI inputs (shared state with estimator)
    this.sroiPatientsEl = document.getElementById('sroi-val-patients');
    this.sroiReductionEl = document.getElementById('sroi-val-reduction');
    this.sroiCostAdmEl = document.getElementById('sroi-val-cost-admission');
    this.sroiUnitCostInput = document.getElementById('sroi-input-unit-cost');
    this.sroiDeadweightInput = document.getElementById('sroi-input-deadweight');
    this.sroiDeadweightDisplay = document.getElementById('sroi-val-deadweight');
    this.sroiRatioEl = document.getElementById('sroi-ratio-value');
    this.sroiHeadlineEl = document.getElementById('sroi-headline-output');
    this.sroiBreakdownEl = document.getElementById('sroi-breakdown-output');

    const updateHandler = () => {
      if (this.patientsInput) this.patientsCovered = Number(this.patientsInput.value) || 0;
      if (this.admissionsInput) this.baselineAdmissionsRate = Number(this.admissionsInput.value) || 0;
      if (this.reductionInput) this.reductionPercent = Number(this.reductionInput.value) || 0;
      if (this.costPerAdmInput) this.costPerAdmissionInr = Math.max(0, Number(this.costPerAdmInput.value) || 0);
      if (this.deviceCostInput) this.deviceCostPerPatientInr = this.deviceCostInput.value.trim();

      if (this.sroiUnitCostInput) this.sroiCostPerPatientInr = this.sroiUnitCostInput.value.trim();
      if (this.sroiDeadweightInput) this.deadweightPercent = Math.min(100, Math.max(0, Number(this.sroiDeadweightInput.value) || 0));

      // Keep optional estimator device cost synced into SROI if SROI is empty and user typed in estimator
      if (document.activeElement === this.deviceCostInput && this.sroiUnitCostInput) {
        this.sroiUnitCostInput.value = this.deviceCostPerPatientInr;
        this.sroiCostPerPatientInr = this.deviceCostPerPatientInr;
      } else if (document.activeElement === this.sroiUnitCostInput && this.deviceCostInput && this.deviceCostPerPatientInr === '') {
        // leave independent unless user edits estimator
      }

      if (this.patientsDisplay) this.patientsDisplay.textContent = this.patientsCovered.toLocaleString('en-IN');
      if (this.admissionsDisplay) this.admissionsDisplay.textContent = this.baselineAdmissionsRate.toFixed(1);
      if (this.reductionDisplay) this.reductionDisplay.textContent = `${this.reductionPercent}%`;
      if (this.sroiDeadweightDisplay) this.sroiDeadweightDisplay.textContent = `${this.deadweightPercent}%`;

      this.calculate();
    };

    [
      this.patientsInput,
      this.admissionsInput,
      this.reductionInput,
      this.costPerAdmInput,
      this.deviceCostInput,
      this.sroiUnitCostInput,
      this.sroiDeadweightInput
    ].forEach(el => {
      if (el) el.addEventListener('input', updateHandler);
    });

    this.calculate();
  }

  calculate() {
    const totalBaselineAdmissions = this.patientsCovered * this.baselineAdmissionsRate;
    const admissionsAvoided = Math.round(totalBaselineAdmissions * (this.reductionPercent / 100));
    const totalSavingsInr = admissionsAvoided * this.costPerAdmissionInr;
    const savingsInCrores = (totalSavingsInr / 10000000).toFixed(1);

    if (this.avoidedEl) {
      this.avoidedEl.textContent = admissionsAvoided.toLocaleString('en-IN');
    }
    if (this.savingsEl) {
      this.savingsEl.textContent = `₹${savingsInCrores} Cr`;
    }
    if (this.assumptionSummaryEl) {
      const admLakh = (this.costPerAdmissionInr / 100000).toFixed(2).replace(/\.00$/, '');
      this.assumptionSummaryEl.textContent = `Assumptions: ${this.patientsCovered.toLocaleString('en-IN')} patients · ${this.baselineAdmissionsRate.toFixed(1)} adm/pt/yr · ${this.reductionPercent}% avoided · ₹${admLakh} lakh/admission (editable)`;
    }

    // Optional net savings if device cost is entered
    const unitDeviceCost = Number(this.deviceCostPerPatientInr);
    if (this.netSavingsEl && this.netSavingsValEl) {
      if (this.deviceCostPerPatientInr !== '' && Number.isFinite(unitDeviceCost) && unitDeviceCost > 0) {
        const totalProgramCost = unitDeviceCost * this.patientsCovered;
        const netCr = ((totalSavingsInr - totalProgramCost) / 10000000).toFixed(1);
        this.netSavingsValEl.textContent = `₹${netCr} Cr`;
        this.netSavingsEl.style.display = 'block';
      } else {
        this.netSavingsEl.style.display = 'none';
      }
    }

    // SROI Calculation (uses estimator's shared cohort & avoided admissions)
    if (this.sroiPatientsEl) this.sroiPatientsEl.textContent = this.patientsCovered.toLocaleString('en-IN');
    if (this.sroiReductionEl) this.sroiReductionEl.textContent = `${this.reductionPercent}% (${admissionsAvoided.toLocaleString('en-IN')} adm)`;
    if (this.sroiCostAdmEl) this.sroiCostAdmEl.textContent = `₹${this.costPerAdmissionInr.toLocaleString('en-IN')}`;

    const sroiUnitCost = Number(this.sroiCostPerPatientInr);
    if (this.sroiHeadlineEl && this.sroiRatioEl && this.sroiBreakdownEl) {
      if (this.sroiCostPerPatientInr === '' || !Number.isFinite(sroiUnitCost) || sroiUnitCost <= 0) {
        this.sroiRatioEl.textContent = '—';
        this.sroiHeadlineEl.textContent = 'Enter your assumption for device + subscription cost per patient to calculate SROI.';
        this.sroiBreakdownEl.textContent = `Deadweight adjustment: ${this.deadweightPercent}% (editable).`;
      } else {
        const grossValue = totalSavingsInr;
        const adjustedValue = grossValue * (1 - this.deadweightPercent / 100);
        const totalInvestment = sroiUnitCost * this.patientsCovered;
        const ratio = totalInvestment > 0 ? adjustedValue / totalInvestment : 0;
        this.sroiRatioEl.textContent = `₹${ratio.toFixed(2)}`;
        this.sroiHeadlineEl.innerHTML = `For every <strong>₹1</strong> invested, <strong>₹${ratio.toFixed(2)}</strong> of social value (illustrative)`;
        this.sroiBreakdownEl.textContent = `Adjusted value: ₹${(adjustedValue / 10000000).toFixed(1)} Cr (after ${this.deadweightPercent}% deadweight) ÷ Investment: ₹${(totalInvestment / 10000000).toFixed(1)} Cr.`;
      }
    }
  }
}
