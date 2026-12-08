# Emission Factor Sources & Methodology

Every emission factor used by EcoTrack is stored in `src/data/emissionFactors.ts` with explicit metadata (`value`, `unit`, `gasScope`, `boundary`, `sourceOrg`, `sourceTitle`, `sourceUrl`, `geography`, `referenceYear`, `methodologyNotes`, `assumptions`).

## 1. Electricity Grid Factors
- **India National Grid (`india_cea`):** `0.716 kg CO2/kWh` — Central Electricity Authority (CEA), Ministry of Power, Government of India, *CO2 Baseline Database for the Indian Power Sector (Version 19.0)*, 2023 (`https://cea.nic.in/cdm-co2-baseline-database/`). Reports direct generation CO2; multiplied by household monthly kWh and divided by `householdSize` for personal per-capita share.
- **Global Average (`global_iea`):** `0.481 kg CO2/kWh` — International Energy Agency (IEA), *Electricity 2024*, 2023 (`https://www.iea.org/reports/electricity-2024`).
- **EU-27 Average (`eu_eea`):** `0.242 kg CO2e/kWh` — European Environment Agency (EEA), 2023 (`https://www.eea.europa.eu/en/analysis/indicators/greenhouse-gas-emission-intensity-of-1`).
- **US National Grid (`us_egrid`):** `0.373 kg CO2e/kWh` — US EPA *eGRID2022* (`https://www.epa.gov/egrid`).
- **100% On-site Rooftop Solar (`solar_onsite`):** `0 kg CO2e/kWh` operational phase only (GHG Protocol Scope 2 Guidance).

## 2. Transportation Factors
- **Petrol Passenger Car (`transport_petrol_car`):** `0.17 kg CO2e/vehicle-km` — UK DESNZ/DEFRA Conversion Factors 2024 (divided by passenger occupancy).
- **Diesel Passenger Car (`transport_diesel_car`):** `0.17 kg CO2e/vehicle-km` — UK DESNZ/DEFRA Conversion Factors 2024 (divided by passenger occupancy).
- **Battery Electric Car (`transport_electric_car`):** `0.15 kWh/vehicle-km × selected grid factor ÷ occupancy` — prevents mismatch between EV emissions and regional power grids.
- **Petrol Motorcycle / Two-Wheeler (`transport_motorcycle`):** `0.038 kg CO2/vehicle-km` — India GHG Program (WRI India / TERI / CII), 2015 (`https://indiaghgp.org/`), divided by occupancy.
- **Public City Bus (`transport_bus`):** `0.0152 kg CO2/passenger-km` — India GHG Program Intracity Bus, 2015.
- **Train / Metro Rail (`transport_train`):** `0.0095 kg CO2/passenger-km` — India GHG Program / Indian Rail passenger intensity, 2015.
- **Walking & Cycling:** `0 kg CO2e/km` direct operational emissions (dietary energy tracked in Lifestyle to avoid double counting).
- **Commercial Air Travel (`transport_flight_short_medium`):** `0.151 kg CO2e/passenger-km` (including radiative forcing) — UK DESNZ/DEFRA 2024, amortized monthly (`annualFlightKm / 12`).

## 3. Approximate Lifestyle Activity Benchmarks
Labeled as approximate estimates (`isApproximate: true`) in both UI and data model:
- **Dietary Patterns:** Scarborough et al., *Climatic Change* (Oxford University, 2014) standardized 2,000 kcal/day dietary cohort figures converted to monthly kg CO2e (`vegan: 87.9`, `vegetarian: 115.9`, `pescatarian: 135.4`, `mixed_omnivore: 171.3`, `high_meat: 218.7`).
- **Food Waste:** UNEP Food Waste Index Report 2024 / FAO incremental household waste tiers (`low: 0`, `moderate: 14`, `high: 28` kg CO2e/month).
- **Consumer Goods / Shopping:** UK DEFRA / SEI consumption-based tiers (`minimal: 15`, `moderate: 38`, `frequent: 75` kg CO2e/month).
- **Household Waste Disposal:** US EPA WARM / UK DESNZ residual municipal waste tiers (`compost_recycle: 4`, `partial_recycle: 11`, `landfill: 21` kg CO2e/month).
