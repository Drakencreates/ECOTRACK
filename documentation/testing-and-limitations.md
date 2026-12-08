# Testing Summary & Known Limitations

## Automated Tests Executed
- **Runner:** Vitest (`npx vitest run`)
- **Test Suites:**
  - `src/utils/__tests__/calculations.test.ts` (17 tests): Covers unit conversion (`miles` -> `km`), 12-month projection, petrol/diesel car with occupancy, grid-coupled electric vehicle emissions, walking/cycling zero operational emissions, secondary travel + flight amortization, missing-factor `unavailable` handling, CEA India electricity calculation, approximate lifestyle summation, simulation parity (`buildSimulatedInput`), input validation rejections, and highest-category recommendation prioritization.
  - `src/utils/__tests__/storage.test.ts` (4 tests): Covers empty storage initialization, versioned save/hydration, safe recovery from corrupted JSON, and clear-all deletion.
- **Outcome:** 2 test files, 21 tests passed.

## Known Methodological & Product Limitations
1. **Operational vs. Lifecycle Scope:** Transportation and electricity factors focus primarily on operational/combustion emissions (Tank-to-Wheel / Scope 2 generation). Vehicle manufacturing, battery production, and solar panel embodied emissions are excluded and noted in factor metadata.
2. **CO2 vs. CO2e Mix:** CEA India electricity (`0.716 kg CO2/kWh`) and India GHG Program 2-wheeler/bus/rail factors report CO2 rather than full-basket CO2e, whereas car, aviation, and lifestyle datasets report CO2e.
3. **Approximate Lifestyle Benchmarks:** Diet, shopping, and waste inputs map to published cohort/tier estimates rather than metered purchase receipts.
4. **Local-Only Persistence:** Data is stored in browser `localStorage` without cloud sync or multi-user authentication; clearing browser site data removes saved assessments.
5. **Manual Browser Walkthrough Pending:** Responsive desktop/tablet/mobile visual checks and keyboard navigation verification in a live browser remain `[Pending human review]`.
