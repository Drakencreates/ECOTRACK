# EcoTrack — Project Overview

**Product Name:** EcoTrack  
**Tagline:** Measure Your Impact. Make Every Action Count.  
**Category:** Environmental Technology / Sustainability  
**Event:** ISTE PromptVerse Hackathon  

## Mission
EcoTrack makes personal carbon footprint measurement accessible, understandable, transparent, and actionable by translating everyday routines into verifiable monthly and annual CO2/CO2e estimates.

## Core User Journey
1. **Understand the problem:** Editorial landing page (`/`) explains why household power, daily transport, and lifestyle habits shape personal emissions, with an interactive sample preview.
2. **Enter lifestyle information:** Guided 3-step + review assessment (`/assessment`) collects commute modes, distances, actual monthly kWh electricity bills, household size, and lifestyle tiers.
3. **Calculate emissions:** Pure TypeScript calculation engine applies documented factors (`src/data/emissionFactors.ts`) with full precision and explicit CO2/CO2e scope boundaries.
4. **Explore results:** Dashboard (`/dashboard`) and detailed breakdown (`/results`) render category charts (Recharts) and formula-level provenance.
5. **Simulate changes:** Interactive What-If Simulator (`/simulator`) tests commute shifts, electricity reductions, rooftop solar, and lifestyle changes using the exact same calculation engine.
6. **Discover recommendations:** Prioritized actions (`/recommendations`) compute defensible monthly and annual savings for the user's highest-impact categories.
7. **Track progress:** LocalStorage-backed history (`/history`) stores saved assessments with corruption recovery and historical trend charting.
