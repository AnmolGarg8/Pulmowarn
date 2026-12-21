# 📚 Clinical & Scientific References

This document records the foundational biomedical literature, epidemiological studies, and engineering benchmarks referenced throughout the **PulmoWarn** system.

---

## 1. Indian & Global Epidemiology of COPD

1. **India State-Level Disease Burden Initiative CRD Collaborators (2018)**. *The burden of chronic respiratory diseases and their heterogeneity across the states of India: the Global Burden of Disease Study 1990–2016*. **The Lancet Global Health**, 6(12), e1363–e1374.  
   - **DOI**: [10.1016/S2214-109X(18)30409-1](https://doi.org/10.1016/S2214-109X(18)30409-1)  
   - **PMID**: [30219316](https://pubmed.ncbi.nlm.nih.gov/30219316/)  
   - **Key Finding**: In 2016, there were 55.3 million individuals with COPD in India. India contributed 32.0% of the total global DALYs from chronic respiratory diseases. Crucially, 53.7% of COPD DALYs in India were attributable to ambient and household air pollution (compared to 25.4% attributable to tobacco smoking).

2. **Salvi, S., et al. (2018)**. *Letter from India: Chronic Obstructive Pulmonary Disease*. **Respirology**, 23(1), 106–107.  
   - **DOI**: [10.1111/resp.13210](https://doi.org/10.1111/resp.13210)  
   - **Key Finding**: Reports that COPD claims approximately 8.4 lakh (840,000) lives every year in India, second only to cardiovascular diseases.

3. **GBD Chronic Respiratory Disease Collaborators (2023)**. *Global, regional, and national burden of chronic obstructive pulmonary disease, 1990–2019: a systematic analysis for the Global Burden of Disease Study 2019*. **The Lancet Global Health**, 11(8), e1183–e1195.  
   - **Key Finding**: COPD was responsible for 3.3 million deaths globally in 2019. India is projected to bear the 3rd-highest cumulative economic burden from COPD globally between 2020 and 2050 due to lost productivity and catastrophic healthcare spending.

4. **Clinical Transcutaneous CO₂ Monitor Economics**:  
   - Clinical transcutaneous CO2 monitors cost in the order of USD 10,000+ (about Rs 8 lakh+), as cited in the project research paper (Garg A.), rendering them unavailable for continuous home care or primary healthcare centers in low-resource settings.

---

## 2. Respiratory Acoustics & Rhonchi Detection

5. **Pasterkamp, H., Kraman, S. S., & Wodicka, G. R. (1997)**. *Respiratory sounds: Advances in understanding and application*. **American Journal of Respiratory and Critical Care Medicine**, 156(3), 974–987.  
   - **DOI**: [10.1164/ajrccm.156.3.9701115](https://doi.org/10.1164/ajrccm.156.3.9701115)  
   - **Key Finding**: Rhonchi are continuous adventitious lung sounds characterized by sinusoidal or quasi-sinusoidal waveforms typically concentrated in the low-frequency band (100–300 Hz). They are produced by airway wall flutter in the presence of fluid or mucus secretions.

6. **Rocha, B. M., et al. (2019)**. *An open access database for the evaluation of respiratory sound classification algorithms*. **Physiological Measurement**, 40(3), 035001. (ICBHI 2017 Challenge).  
   - **DOI**: [10.1088/1361-6579/ab03ea](https://doi.org/10.1088/1361-6579/ab03ea)  
   - **Dataset Citation**: 2017 International Conference on Biomedical and Health Informatics (ICBHI) Respiratory Sound Database containing 5.5 hours of standardized respiratory audio annotations.

7. **Bohadana, A., Izbicki, G., & Kraman, S. S. (2014)**. *Fundamentals of lung auscultation*. **New England Journal of Medicine**, 370(8), 744–751.  
   - **DOI**: [10.1056/NEJMra1302901](https://doi.org/10.1056/NEJMra1302901)  
   - **Key Finding**: Establishes acoustic differentiation of rhonchi (secretions in large/medium airways) versus wheezes (bronchospasm / airway narrowing) and crackles (alveolar re-opening).

---

## 3. Transcutaneous Blood Gas & Hypercapnic Failure

8. **Storre, J. H., et al. (2007)**. *Transcutaneous PCO₂ monitoring in acute hypercapnic respiratory failure*. **European Respiratory Journal**, 30(2), 295–302.  
   - **DOI**: [10.1183/09031936.00122906](https://doi.org/10.1183/09031936.00122906)  
   - **Key Finding**: Continuous non-invasive $P_{\text{tc}}\text{CO}_2$ correlates tightly with arterial blood gas $P_{\text{a}}\text{CO}_2$ ($r = 0.94$), providing real-time trending of acute ventilatory decompensation.

9. **Global Initiative for Chronic Obstructive Lung Disease (GOLD 2024 Report)**.  
   - *Global Strategy for the Diagnosis, Management, and Prevention of Chronic Obstructive Pulmonary Disease*.  
   - **Key Finding**: Mucus hypersecretion and sputum retention are primary drivers of acute exacerbations requiring non-invasive ventilation (NIV) and intensive care.
