'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Car,
  Compass,
  Leaf,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import heroLandscapeImg from '@/src/assets/images/hero_sustainable_landscape_1796725465335.jpg';
import cleanEnergyImg from '@/src/assets/images/editorial_clean_energy_1796725465711.jpg';
import greenMobilityImg from '@/src/assets/images/editorial_green_mobility_1796725466244.jpg';
import { LinkButton } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { CategoryBarChart, CategoryDonutChart } from '@/src/components/charts/CarbonCharts';
import { calculateAssessment } from '@/src/utils/calculations';
import { AssessmentInput } from '@/src/types/carbon';
import { formatCategoryLabel, formatKg, formatPercent, formatTonnes } from '@/src/utils/formatters';
import { cn } from '@/lib/utils';

const SAMPLE_PROFILES: {
  id: string;
  label: string;
  summary: string;
  input: AssessmentInput;
}[] = [
  {
    id: 'urban_car',
    label: 'Solo Petrol Car Commuter',
    summary: '24 km/day petrol car (22 days/mo), 320 kWh shared by 3 people (India grid), moderate omnivore',
    input: {
      transport: {
        primaryMode: 'petrol_car',
        dailyDistance: 24,
        unit: 'km',
        travelDaysPerMonth: 22,
        occupancy: 1,
        hasSecondaryMode: false,
        annualFlightKm: 2400,
      },
      electricity: {
        monthlyKwh: 320,
        householdSize: 3,
        gridRegion: 'india_cea',
      },
      lifestyle: {
        diet: 'mixed_omnivore',
        foodWaste: 'moderate',
        shopping: 'moderate',
        waste: 'partial_recycle',
      },
    },
  },
  {
    id: 'two_wheeler',
    label: 'Two-Wheeler & Vegetarian Home',
    summary: '16 km/day scooter (24 days/mo), 200 kWh shared by 4 people (India grid), vegetarian diet',
    input: {
      transport: {
        primaryMode: 'motorcycle',
        dailyDistance: 16,
        unit: 'km',
        travelDaysPerMonth: 24,
        occupancy: 1,
        hasSecondaryMode: false,
        annualFlightKm: 0,
      },
      electricity: {
        monthlyKwh: 200,
        householdSize: 4,
        gridRegion: 'india_cea',
      },
      lifestyle: {
        diet: 'vegetarian',
        foodWaste: 'low',
        shopping: 'minimal',
        waste: 'compost_recycle',
      },
    },
  },
  {
    id: 'metro_solar',
    label: 'Metro Transit & Rooftop Solar',
    summary: '20 km/day metro rail (22 days/mo), 180 kWh on-site rooftop solar, plant-forward habits',
    input: {
      transport: {
        primaryMode: 'train',
        dailyDistance: 20,
        unit: 'km',
        travelDaysPerMonth: 22,
        occupancy: 1,
        hasSecondaryMode: true,
        secondaryMode: 'cycling',
        secondaryDailyDistance: 4,
        secondaryTravelDaysPerMonth: 22,
        annualFlightKm: 0,
      },
      electricity: {
        monthlyKwh: 180,
        householdSize: 2,
        gridRegion: 'solar_onsite',
      },
      lifestyle: {
        diet: 'vegan',
        foodWaste: 'low',
        shopping: 'minimal',
        waste: 'compost_recycle',
      },
    },
  },
];

export function LandingShowcase() {
  const [selectedProfileId, setSelectedProfileId] = useState(SAMPLE_PROFILES[0].id);

  const selectedProfile =
    SAMPLE_PROFILES.find((p) => p.id === selectedProfileId) ?? SAMPLE_PROFILES[0];

  const previewAssessment = useMemo(() => {
    return calculateAssessment(selectedProfile.input, {
      id: `sample_${selectedProfile.id}`,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
  }, [selectedProfile]);

  return (
    <>
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-center lg:col-span-6"
          >
            <p className="text-xs font-semibold tracking-wide text-[#1F7A4D]">
              Measure Your Impact · Make Every Action Count
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-[#123B2A] leading-[1.08]"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                textWrap: 'balance',
              }}
            >
              Your Everyday Choices Shape Our Planet.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5A665C] sm:text-lg">
              Understand your carbon footprint, discover what drives your emissions, and take meaningful steps towards a more sustainable future.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton href="/assessment" variant="primary" size="lg">
                <span>Calculate My Footprint</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="#how-it-works" variant="outline" size="lg">
                <span>Explore EcoTrack</span>
              </LinkButton>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#DCE2D8] pt-6">
              <div>
                <div className="font-display text-lg font-bold text-[#123B2A] tabular-nums">
                  3 Core Pillars
                </div>
                <div className="mt-0.5 text-xs text-[#5A665C]">
                  Transport, power, lifestyle
                </div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-[#123B2A] tabular-nums">
                  0.716 kg/kWh
                </div>
                <div className="mt-0.5 text-xs text-[#5A665C]">
                  CEA India grid factor
                </div>
              </div>
              <div>
                <div className="font-display text-lg font-bold text-[#123B2A] tabular-nums">
                  100% Local
                </div>
                <div className="mt-0.5 text-xs text-[#5A665C]">
                  Browser-private storage
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-2xl border border-[#DCE2D8] bg-[#123B2A]">
              <Image
                src={heroLandscapeImg}
                alt="Timber and glass sustainable architectural pavilion surrounded by sunlit forest greenery"
                fill
                priority
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#123B2A]/85 via-[#123B2A]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                <div className="text-xs font-medium text-[#DDF3E5]">
                  Transparent Carbon Accounting · Sample Baseline Output
                </div>
                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <span className="font-display text-2xl font-bold tabular-nums">
                      {formatKg(previewAssessment.totalMonthlyKgCo2e)} kg CO2e
                    </span>
                    <span className="ml-2 text-xs text-[#DDF3E5]">
                      / month ({selectedProfile.label})
                    </span>
                  </div>
                  <LinkButton href="/sources" variant="secondary" size="sm">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect Factors</span>
                  </LinkButton>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: ENVIRONMENTAL PROBLEM INTRODUCTION */}
      <section className="border-y border-[#DCE2D8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#1F7A4D]">
                Why Measurement Matters
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#123B2A] sm:text-3xl">
                Most people underestimate which daily habits drive their emissions.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4 text-sm leading-relaxed text-[#5A665C]">
              <p>
                Everyday routines—how far we commute alone, how many electricity units our cooling appliances draw from coal-heavy power grids, and how we manage food and waste—quietly compound across twelve months. Without clear numbers, sustainability advice feels abstract.
              </p>
              <p>
                EcoTrack replaces guesswork with documented emission factors from the Central Electricity Authority (CEA), India GHG Program, and UK DESNZ conversion tables so you can pinpoint your largest emission source and test changes before committing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THREE CORE FEATURES (ASYMMETRIC EDITORIAL LAYOUT) */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#1F7A4D]">Core Platform Capabilities</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#123B2A] sm:text-3xl">
            Designed for clarity from input to action.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card padding="none" className="overflow-hidden lg:col-span-7 flex flex-col">
            <div className="relative h-64 w-full bg-[#123B2A]">
              <Image
                src={greenMobilityImg}
                alt="Sunlit urban greenway with cyclists and electric public transit tram"
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1F7A4D]">
                  <Car className="h-4 w-4" aria-hidden="true" />
                  <span>01. Multi-Modal Assessment Engine</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-[#123B2A]">
                  Accurate commute, utility, and lifestyle accounting
                </h3>
                <p className="mt-2 text-sm text-[#5A665C] leading-relaxed">
                  Captures primary and secondary travel modes, vehicle occupancy, actual kWh utility bills, household size allocation, and clearly labeled lifestyle activity tiers without forcing appliance-level guesswork.
                </p>
              </div>
              <div className="mt-5">
                <LinkButton href="/assessment" variant="outline" size="sm">
                  Start 3-Step Assessment
                </LinkButton>
              </div>
            </div>
          </Card>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <Card padding="md" className="flex-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1F7A4D]">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>02. Interactive What-If Simulator</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-[#123B2A]">
                Test realistic habit shifts in real time
              </h3>
              <p className="mt-2 text-sm text-[#5A665C] leading-relaxed">
                Shift car commutes to metro or bus, trim monthly kWh usage, or test rooftop solar using the exact same calculation engine—never disconnected formulas.
              </p>
            </Card>

            <Card padding="none" className="overflow-hidden flex-1 flex flex-col">
              <div className="relative h-44 w-full bg-[#123B2A]">
                <Image
                  src={cleanEnergyImg}
                  alt="Solar photovoltaic arrays and wind turbines across green hills at golden hour"
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1F7A4D]">
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>03. Documented Factor Provenance</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-[#123B2A]">
                  Every number backed by published sources
                </h3>
                <p className="mt-1.5 text-sm text-[#5A665C] leading-relaxed">
                  Inspect reference years, CO2 vs. CO2e scope boundaries, and source links for every calculation.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW ECOTRACK WORKS */}
      <section id="how-it-works" className="border-y border-[#DCE2D8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#1F7A4D]">Workflow</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#123B2A] sm:text-3xl">
              How EcoTrack works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01.',
                title: 'Enter Lifestyle Data',
                body: 'Complete three concise steps covering daily travel, monthly kWh utility usage, and lifestyle habits.',
              },
              {
                num: '02.',
                title: 'Calculate Emissions',
                body: 'Pure calculation functions apply verified regional grid and transport factors to estimate monthly and annual CO2e.',
              },
              {
                num: '03.',
                title: 'Simulate Reductions',
                body: 'Experiment with shifting commutes, lowering kWh usage, or adjusting diet and waste habits to compare savings.',
              },
              {
                num: '04.',
                title: 'Track Progress',
                body: 'Save assessments locally in your browser to monitor monthly category changes over time.',
              },
            ].map((item) => (
              <Card key={item.num} padding="md" className="bg-[#F7F8F3]">
                <div className="font-mono text-sm font-semibold text-[#1F7A4D]">
                  {item.num}
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-[#123B2A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#5A665C] leading-relaxed">
                  {item.body}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: INTERACTIVE CARBON IMPACT VISUALIZATION PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#1F7A4D]">
              Live Calculation Engine Preview
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#123B2A] sm:text-3xl">
              See how everyday scenarios shape your footprint
            </h2>
            <p className="mt-2 text-sm text-[#5A665C]">
              Select a sample profile below to preview real calculations generated by EcoTrack’s engine before entering your own data.
            </p>
          </div>

          <div
            className="inline-flex flex-wrap gap-1 rounded-lg border border-[#DCE2D8] bg-white p-1"
            role="group"
            aria-label="Sample scenario profiles"
          >
            {SAMPLE_PROFILES.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => setSelectedProfileId(profile.id)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                  selectedProfileId === profile.id
                    ? 'bg-[#123B2A] text-white'
                    : 'text-[#5A665C] hover:text-[#123B2A] hover:bg-[#F7F8F3]'
                )}
              >
                {profile.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card tone="forest" padding="lg" className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="text-xs text-[#DDF3E5]">
                Sample Scenario Output (Not Your Saved Data)
              </div>
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                {selectedProfile.label}
              </h3>
              <p className="mt-2 text-xs text-[#DDF3E5]/90 leading-relaxed">
                {selectedProfile.summary}
              </p>

              <div className="mt-6 border-t border-white/15 pt-5">
                <div className="text-xs text-[#DDF3E5]">Estimated Monthly Total</div>
                <div className="mt-1 font-display text-4xl font-bold tabular-nums">
                  {formatKg(previewAssessment.totalMonthlyKgCo2e)}{' '}
                  <span className="text-sm font-normal text-[#DDF3E5]">kg CO2e</span>
                </div>
                <div className="mt-2 text-xs text-[#DDF3E5]/85 tabular-nums">
                  Annual estimate: {formatTonnes(previewAssessment.totalAnnualKgCo2e)} tonnes CO2e/yr
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-white/10 p-4 text-xs">
              <div className="text-[#DDF3E5]">Dominant Category</div>
              <div className="mt-1 font-semibold text-white">
                {formatCategoryLabel(previewAssessment.highestCategory)} (
                {formatPercent(previewAssessment.highestCategorySharePct)})
              </div>
            </div>
          </Card>

          <Card padding="md" className="lg:col-span-4">
            <h3 className="font-display text-base font-bold text-[#123B2A]">
              Share by Category
            </h3>
            <p className="mt-1 text-xs text-[#5A665C]">
              Live donut breakdown from selected sample inputs.
            </p>
            <div className="mt-2">
              <CategoryDonutChart assessment={previewAssessment} />
            </div>
          </Card>

          <Card padding="md" className="lg:col-span-4">
            <h3 className="font-display text-base font-bold text-[#123B2A]">
              Monthly Output Comparison
            </h3>
            <p className="mt-1 text-xs text-[#5A665C]">
              Direct transport & electricity vs. approximate lifestyle.
            </p>
            <div className="mt-2">
              <CategoryBarChart assessment={previewAssessment} />
            </div>
          </Card>
        </div>
      </section>

      {/* SECTION 5: SUSTAINABILITY AWARENESS / ABOUT */}
      <section id="about" className="border-t border-[#DCE2D8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <Card padding="md" className="bg-[#F7F8F3]">
              <Compass className="h-5 w-5 text-[#1F7A4D]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#123B2A]">
                Accessible Measurement
              </h3>
              <p className="mt-2 text-sm text-[#5A665C] leading-relaxed">
                Built so any student, commuter, or household can understand their carbon footprint in under three minutes using familiar units like km and monthly kWh bills.
              </p>
            </Card>

            <Card padding="md" className="bg-[#F7F8F3]">
              <BarChart3 className="h-5 w-5 text-[#1F7A4D]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#123B2A]">
                Scientific Restraint
              </h3>
              <p className="mt-2 text-sm text-[#5A665C] leading-relaxed">
                Zero fabricated benchmarks, zero hidden multipliers, and explicit labeling between metered CO2 factors and approximate lifestyle CO2e estimates.
              </p>
            </Card>

            <Card padding="md" className="bg-[#F7F8F3]">
              <Leaf className="h-5 w-5 text-[#1F7A4D]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-lg font-bold text-[#123B2A]">
                Actionable Focus
              </h3>
              <p className="mt-2 text-sm text-[#5A665C] leading-relaxed">
                Recommendations prioritize your highest-impact categories and compute potential monthly savings directly through the core engine.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 6: FINAL CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Card tone="forest" padding="lg">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Ready to measure your personal carbon footprint?
              </h2>
              <p className="mt-2 text-sm text-[#DDF3E5] leading-relaxed">
                Run your 3-step assessment, explore your category breakdown, and test practical reductions in the simulator.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <LinkButton href="/assessment" variant="secondary" size="lg">
                <span>Calculate My Footprint</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LinkButton>
              <LinkButton
                href="/sources"
                variant="outline"
                size="lg"
                className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
              >
                <span>Methodology & Sources</span>
              </LinkButton>
            </div>
          </div>
        </Card>
      </section>
    </>
  );
}
