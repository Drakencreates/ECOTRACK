# Technical Documentation

## Architecture Stack
Built on the existing repository framework (`package.json`):
- **Framework:** Next.js 15.4.9 (App Router) + React 19.2.1 + TypeScript 5.9.3
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`) with design tokens in `app/globals.css`
- **Visualizations:** Recharts (Donut chart, Comparison Bar chart, Historical Line chart)
- **Icons & Motion:** `lucide-react` and `motion/react`
- **Persistence:** Browser `localStorage` with schema versioning (`STORAGE_SCHEMA_VERSION = 1`)
- **Testing:** Vitest (`vitest.config.ts`)

## Route Structure
- `/` (`app/page.tsx`): Editorial landing page and interactive sample scenario preview
- `/assessment` (`app/assessment/page.tsx`): Multi-step questionnaire with draft persistence and review step
- `/dashboard` (`app/dashboard/page.tsx`): Personal overview KPIs, Recharts charts, and priority actions
- `/results` (`app/results/page.tsx`): Line-by-line calculation formulas, applied factors, and assumptions
- `/simulator` (`app/simulator/page.tsx`): Interactive What-If reduction simulator
- `/recommendations` (`app/recommendations/page.tsx`): Filterable, bookmarkable personalized recommendations
- `/history` (`app/history/page.tsx`): Saved assessment history, trend chart, active selection, and clear-data control
- `/sources` (`app/sources/page.tsx`): Full searchable/filterable emission factor registry and methodology rules

## Modular Directory Structure
- `src/types/carbon.ts`: Strict domain types for inputs, factor records, category results, and simulations
- `src/data/emissionFactors.ts`: Documented emission factor registry and constants
- `src/utils/calculations.ts`: Pure calculation engine (`calculateTransportationEmissions`, `calculateElectricityEmissions`, `calculateLifestyleEmissions`, `calculateTotalEmissions`, `calculateAssessment`, `buildSimulatedInput`)
- `src/utils/validation.ts`: Input validation for all steps
- `src/utils/recommendations.ts`: Calculation-backed recommendation engine
- `src/utils/storage.ts`: Versioned `localStorage` load/save/recovery/hydration helpers
- `src/hooks/useEcoTrackStore.ts`: Synchronized single-source-of-truth store hook
- `src/components/`: Reusable UI primitives (`Button`, `Card`, `Navbar`, `Footer`, `WorkspaceShell`), charts, wizard, and landing showcase
