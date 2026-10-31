# Contributing to PulmoWarn

Thank you for your interest in contributing to the **PulmoWarn** project. This project is submitted for the **Hack for Social Cause 2027** (Ministry of Youth Affairs & Sports, Govt. of India + IIT Bombay) under the **Healthcare, Wellbeing & Service Delivery** theme.

## Code of Conduct & Medical Research Integrity
- **Safety First**: This repository is a biomedical engineering simulation and prototype. Never alter clinical thresholds without referencing peer-reviewed evidence.
- **Data Integrity**: Never fabricate or manipulate benchmark recordings or clinical claims. All synthetic waveforms must be labeled as `SYNTHETIC / FOR DEMO`.
- **Zero Heavy Dependencies**: Core DSP and state algorithms must remain lightweight and executable in standard environments without proprietary dependencies.

## Development Workflow
1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run tests before committing:
   ```bash
   npm test
   ```
4. Verify build:
   ```bash
   npm run build
   ```
5. Follow Conventional Commits format (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
6. Submit a Pull Request targeting the `main` branch with an explanation of your changes and any relevant test coverage.

## Reporting Issues
For bug reports or feature suggestions, please open a GitHub Issue with clear reproduction steps and browser/hardware context.
