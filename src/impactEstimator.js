/**
 * PulmoWarn Transparent Assumptions-Based Impact Estimator
 * Public Health & Economic Projection Model for District / State Health Systems
 */

import { t } from './i18n.js';

export class ImpactEstimator {
  constructor() {
    this.patientsCovered = 10000;       // Default cohort size (e.g. 10,000 COPD patients in a high-pollution district)
    this.baselineAdmissionsRate = 1.2;  // Average emergency admissions / exacerbations per patient per year
    this.reductionPercent = 35;         // Target reduction through early home sputum clearance
    this.costPerAdmissionInr = 150000;  // Average ICU/high-dependency admission cost in India (~₹1.5 Lakhs)
  }

  init(containerId = 'impact-estimator-container') {
    const container = document.getElementById(containerId);
    if (!container) return;

    this.patientsInput = document.getElementById('impact-input-patients');
    this.admissionsInput = document.getElementById('impact-input-admissions');
    this.reductionInput = document.getElementById('impact-input-reduction');

    this.patientsDisplay = document.getElementById('impact-val-patients');
    this.admissionsDisplay = document.getElementById('impact-val-admissions');
    this.reductionDisplay = document.getElementById('impact-val-reduction');

    this.avoidedEl = document.getElementById('impact-output-avoided');
    this.savingsEl = document.getElementById('impact-output-savings');

    const updateHandler = () => {
      if (this.patientsInput) this.patientsCovered = Number(this.patientsInput.value);
      if (this.admissionsInput) this.baselineAdmissionsRate = Number(this.admissionsInput.value);
      if (this.reductionInput) this.reductionPercent = Number(this.reductionInput.value);

      if (this.patientsDisplay) this.patientsDisplay.textContent = this.patientsCovered.toLocaleString('en-IN');
      if (this.admissionsDisplay) this.admissionsDisplay.textContent = this.baselineAdmissionsRate.toFixed(1);
      if (this.reductionDisplay) this.reductionDisplay.textContent = `${this.reductionPercent}%`;

      this.calculate();
    };

    if (this.patientsInput) this.patientsInput.addEventListener('input', updateHandler);
    if (this.admissionsInput) this.admissionsInput.addEventListener('input', updateHandler);
    if (this.reductionInput) this.reductionInput.addEventListener('input', updateHandler);

    this.calculate();
  }

  calculate() {
    // Total annual baseline admissions
    const totalBaselineAdmissions = this.patientsCovered * this.baselineAdmissionsRate;
    
    // Avoided admissions
    const admissionsAvoided = Math.round(totalBaselineAdmissions * (this.reductionPercent / 100));
    
    // Total INR savings
    const totalSavingsInr = admissionsAvoided * this.costPerAdmissionInr;
    const savingsInCrores = (totalSavingsInr / 10000000).toFixed(1);

    if (this.avoidedEl) {
      this.avoidedEl.textContent = admissionsAvoided.toLocaleString('en-IN');
    }
    if (this.savingsEl) {
      this.savingsEl.textContent = `₹${savingsInCrores} Cr`;
    }
  }
}
