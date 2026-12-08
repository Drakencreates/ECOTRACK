# EcoTrack — Showcase Video Script (Approx. 2 Minutes)

## 0:00–0:15 — Problem
"Every day, commuting, household electricity, and consumption habits generate personal carbon emissions—yet most calculators give a single opaque number with no explanation of where it comes from or how to reduce it."

## 0:15–0:30 — Product Overview
"Meet EcoTrack: a transparent personal carbon footprint platform built to measure your impact across transportation, electricity, and daily lifestyle using documented emission factors."
*(Show Landing Page `/` hero and interactive sample scenario toggle.)*

## 0:30–0:55 — Assessment Workflow
"Starting an assessment takes under three minutes. In Step 1, you enter your commute mode, daily distance, travel days, and vehicle occupancy—only when relevant. In Step 2, you enter your actual monthly kWh utility bill and household size so EcoTrack calculates your personal per-capita share using India's CEA grid factor of 0.716 kg CO2 per kWh. In Step 3, you select high-level lifestyle tiers, clearly labeled as approximate estimates, then review and calculate."
*(Walk through `/assessment` steps 1–4.)*

## 0:55–1:15 — Results & Dashboard
"The dashboard and results view immediately display your monthly kg CO2e, 12-month annual estimate, category contribution donut and bar charts, and exact formula breakdowns with source citations."
*(Show `/dashboard` and `/results`.)*

## 1:15–1:40 — Simulator & Recommendations
"In the What-If Simulator, shifting 40% of solo car commutes to public bus or cutting household kWh by 15% recalculates your footprint live through the exact same calculation engine. Personalized recommendations then prioritize your highest-impact category with defensible monthly and annual savings."
*(Adjust sliders on `/simulator`, then show `/recommendations` and `/sources`.)*

## 1:40–2:00 — Technical Highlights & Conclusion
"Under the hood, EcoTrack decouples a pure, unit-tested TypeScript calculation engine from Next.js UI components, persists history safely in browser LocalStorage, and cites every factor openly. EcoTrack: Measure Your Impact. Make Every Action Count."
