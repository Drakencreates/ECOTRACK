# EcoTrack — 10-Slide Hackathon Presentation

## Slide 1: Title and Team Introduction
- **Title:** EcoTrack — Measure Your Impact. Make Every Action Count.
- **Event:** ISTE PromptVerse Hackathon
- **Tagline:** Transparent Personal Carbon Footprint Assessment & Reduction Simulator
- **Team:** `[Insert Team Name & Member Roles]`

## Slide 2: Problem Statement
- Individuals want to lower their environmental impact, yet most personal carbon calculators act as opaque black boxes.
- Common gaps include undocumented emission factors, mixed CO2/CO2e units, double-counted household utility bills, and generic advice disconnected from real numbers.

## Slide 3: Why the Problem Matters
- Household electricity, daily commuting, and consumption habits drive a substantial share of urban per-capita emissions.
- With India's national electricity grid averaging `0.716 kg CO2/kWh` (CEA v19.0), small changes in kWh usage, vehicle occupancy, and transit mode create measurable annual differences—if users can see them clearly.

## Slide 4: The EcoTrack Solution
- A modular, client-first web platform that estimates personal monthly and annual emissions across **Transportation**, **Household Electricity**, and **Daily Lifestyle**.
- Every figure is traceable to a published factor, paired with interactive visualizations, a What-If reduction simulator, and calculation-backed recommendations.

## Slide 5: Application Demonstration
- **Landing Page (`/`):** Editorial overview + interactive 3-profile sample calculation preview.
- **Assessment (`/assessment`):** 3-step guided questionnaire + editable review with draft autosave.
- **Dashboard & Results (`/dashboard`, `/results`):** Monthly kg CO2e, 12× annual projection, Recharts Donut/Bar charts, and formula breakdowns.
- **Simulator & Recommendations (`/simulator`, `/recommendations`):** Live habit sliders and prioritized savings.
- **History & Sources (`/history`, `/sources`):** Trend tracking and full factor citation registry.

## Slide 6: Technology and Architecture
- **Frontend:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Motion.
- **Charts & Icons:** Recharts + Lucide React.
- **Persistence:** Versioned browser `localStorage` with JSON corruption recovery and zero external backend dependency.
- **Modular Separation:** Pure calculation engine (`src/utils/calculations.ts`) decoupled from UI components and verified by 21 Vitest unit tests.

## Slide 7: Calculation Methodology
- **Transportation:** `distance (km) × mode factor ÷ occupancy` (EVs dynamically compute `0.15 kWh/km × selected grid factor ÷ occupancy`; flights amortized `annualKm / 12`).
- **Electricity:** `monthlyKwh × gridFactor ÷ householdSize` for true per-person allocation (CEA India `0.716 kg CO2/kWh` default).
- **Lifestyle:** Explicitly labeled approximate activity-tier estimates (Scarborough et al. diet cohorts, UNEP food waste, DEFRA/SEI goods, EPA WARM waste).

## Slide 8: Innovation and Key Features
- **Single-Engine Parity:** The What-If Simulator runs the exact same pure functions as the primary assessment—zero fabricated savings formulas.
- **Dynamic EV-Grid Coupling:** Switching grid source (e.g., India Grid to On-site Solar) updates both electricity and electric vehicle emissions simultaneously.
- **Full Provenance Page:** Every factor's boundary, gas scope, reference year, and source URL is inspectable in `/sources`.

## Slide 9: Impact, Limitations and Future Scope
- **Impact:** Empowers students, commuters, and households to identify their #1 emission driver in under 3 minutes.
- **Honest Limitations:** Operational scopes exclude vehicle/solar manufacturing; lifestyle tiers are approximate rather than receipt-metered; local browser storage only.
- **Future Scope:** State-level DISCOM grid factors, optional cloud sync for longitudinal cohorts, and CSV/PDF report exports.

## Slide 10: Conclusion
- EcoTrack transforms abstract climate concern into clear, defensible personal numbers and practical action.
- **Measure Your Impact. Make Every Action Count.**
