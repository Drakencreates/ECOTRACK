# Prompt Engineering Documentation

This file records actual interactions and iterative engineering milestones observed during the build session without fabricating intermediate prompts or human edits.

## Session Record

### Milestone 0 — Master Engineering Specification
- **Date:** 2026-12-08
- **Model / Environment:** Google AI Studio Build (Next.js 15.4.9 / TypeScript workspace)
- **Prompt Summary:** User provided the EcoTrack Master Product Engineering Prompt specifying product identity, design palette (`#123B2A`, `#1F7A4D`, `#65B98A`, `#DDF3E5`, `#F7F8F3`), 8 routes, pure calculation engine requirements, documented emission factors, What-If simulator, personalized recommendations, LocalStorage persistence, testing, documentation, and hackathon deliverables, with instructions to inspect the repository and execute phase by phase starting with core functionality and modular architecture.
- **Problem Identified During Audit:** The prompt's Section 3 mentioned Vite/JavaScript/React Router DOM, whereas the actual repository was initialized as Next.js 15.4.9 App Router with TypeScript 5.9.3 and Tailwind CSS v4.
- **Resolution Decision:** Preserved the existing Next.js 15 App Router + TypeScript architecture per Section 2 ("Do not recreate the project unnecessarily; use existing project dependencies wherever possible") and installed only `recharts` and `vitest`.

### Milestone 1 & 2 — Design System, Navigation & Core Calculation Engine
- **Output:** Configured fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`), color tokens, `Navbar`, `Footer`, `WorkspaceShell`, `src/types/carbon.ts`, `src/data/emissionFactors.ts`, `src/utils/calculations.ts`, `src/utils/validation.ts`, `src/utils/formatters.ts`, and `src/utils/recommendations.ts`.
- **Verification:** Executed `npx vitest run` against 21 unit and storage persistence tests; all 21 passed.

### Milestone 3–5 — Assessment Wizard, Workspace Routes, Landing Page & Sources
- **Output:** Implemented `/assessment`, `/dashboard`, `/results`, `/simulator`, `/recommendations`, `/history`, `/sources`, and `/` with 3 generated editorial environmental images (`generate_image`).
- **Pending Human Review:** Team member names for Slide 1 and manual live browser walkthrough / screen recording remain `[Pending human input]`.
