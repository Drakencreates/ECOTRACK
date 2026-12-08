'use client';

import React, { useMemo, useState } from 'react';
import { RotateCcw, TrendingDown, ArrowRight } from 'lucide-react';
import { WorkspaceShell } from '@/src/components/ui/WorkspaceShell';
import { Card, CardHeader } from '@/src/components/ui/Card';
import { Button, LinkButton } from '@/src/components/ui/Button';
import { EmptyAssessmentState } from '@/src/components/workspace/EmptyAssessmentState';
import { CategoryBarChart } from '@/src/components/charts/CarbonCharts';
import { useEcoTrackStore } from '@/src/hooks/useEcoTrackStore';
import { buildSimulatedInput, calculateAssessment } from '@/src/utils/calculations';
import {
  DIET_LABELS,
  FOOD_WASTE_LABELS,
  GRID_REGION_LABELS,
  SHOPPING_LABELS,
  TRANSPORT_MODE_LABELS,
  WASTE_LABELS,
} from '@/src/data/emissionFactors';
import {
  DietType,
  FoodWasteLevel,
  GridRegionId,
  ShoppingFrequency,
  SimulationOverrides,
  WasteManagement,
} from '@/src/types/carbon';
import { formatKg, formatPercent } from '@/src/utils/formatters';

export default function SimulatorPage() {
  const { isLoaded, latestAssessment } = useEcoTrackStore();

  const [shiftTransitPct, setShiftTransitPct] = useState(0);
  const [transitTarget, setTransitTarget] = useState<'bus' | 'train'>('bus');
  const [distanceCutPct, setDistanceCutPct] = useState(0);
  const [flightCutPct, setFlightCutPct] = useState(0);
  const [electricityCutPct, setElectricityCutPct] = useState(0);
  const [gridOverride, setGridOverride] = useState<GridRegionId | ''>('');
  const [dietOverride, setDietOverride] = useState<DietType | ''>('');
  const [foodWasteOverride, setFoodWasteOverride] = useState<FoodWasteLevel | ''>('');
  const [shoppingOverride, setShoppingOverride] = useState<ShoppingFrequency | ''>('');
  const [wasteOverride, setWasteOverride] = useState<WasteManagement | ''>('');

  const handleReset = () => {
    setShiftTransitPct(0);
    setTransitTarget('bus');
    setDistanceCutPct(0);
    setFlightCutPct(0);
    setElectricityCutPct(0);
    setGridOverride('');
    setDietOverride('');
    setFoodWasteOverride('');
    setShoppingOverride('');
    setWasteOverride('');
  };

  const simulatedAssessment = useMemo(() => {
    if (!latestAssessment) return null;
    const overrides: SimulationOverrides = {
      primaryDistanceMultiplier: 1 - distanceCutPct / 100,
      shiftShareToPublicTransit: shiftTransitPct / 100,
      publicTransitTarget: transitTarget,
      annualFlightKmMultiplier: 1 - flightCutPct / 100,
      electricityMultiplier: 1 - electricityCutPct / 100,
      ...(gridOverride ? { gridRegion: gridOverride } : {}),
      ...(dietOverride ? { diet: dietOverride } : {}),
      ...(foodWasteOverride ? { foodWaste: foodWasteOverride } : {}),
      ...(shoppingOverride ? { shopping: shoppingOverride } : {}),
      ...(wasteOverride ? { waste: wasteOverride } : {}),
    };
    const simInput = buildSimulatedInput(latestAssessment.input, overrides);
    return calculateAssessment(simInput);
  }, [
    latestAssessment,
    shiftTransitPct,
    transitTarget,
    distanceCutPct,
    flightCutPct,
    electricityCutPct,
    gridOverride,
    dietOverride,
    foodWasteOverride,
    shoppingOverride,
    wasteOverride,
  ]);

  const deltaStats = useMemo(() => {
    if (!latestAssessment || !simulatedAssessment) return null;
    const current = latestAssessment.totalMonthlyKgCo2e;
    const simulated = simulatedAssessment.totalMonthlyKgCo2e;
    const reduction = current - simulated;
    const reductionPct = current > 0 ? (reduction / current) * 100 : 0;
    return {
      current,
      simulated,
      reduction,
      reductionPct,
      annualReduction: reduction * 12,
    };
  }, [latestAssessment, simulatedAssessment]);

  return (
    <WorkspaceShell
      title="What-If Carbon Reduction Simulator"
      description="Test realistic lifestyle, electricity, and commute shifts using the exact same calculation engine and documented emission factors."
      actions={
        latestAssessment ? (
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Simulation</span>
          </Button>
        ) : undefined
      }
    >
      {!isLoaded ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#DCE2D8] bg-white" />
      ) : !latestAssessment || !simulatedAssessment || !deltaStats ? (
        <EmptyAssessmentState
          title="Complete an assessment before running simulations"
          description="The simulator uses your baseline travel, electricity, and lifestyle inputs so every projected saving matches your real activity profile."
        />
      ) : (
        <div className="space-y-6">
          {/* Live Simulation KPI Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card padding="md">
              <div className="text-xs font-medium text-[#5A665C]">
                Current Baseline
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-bold text-[#123B2A] tabular-nums">
                  {formatKg(deltaStats.current)}
                </span>
                <span className="text-xs text-[#5A665C]">kg CO2e/mo</span>
              </div>
            </Card>

            <Card tone="forest" padding="md">
              <div className="text-xs font-medium text-[#DDF3E5]">
                Simulated Footprint
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-bold text-white tabular-nums">
                  {formatKg(deltaStats.simulated)}
                </span>
                <span className="text-xs text-[#DDF3E5]">kg CO2e/mo</span>
              </div>
            </Card>

            <Card tone="mint" padding="md">
              <div className="text-xs font-medium text-[#123B2A]">
                Monthly Change
              </div>
              <div className="mt-2 flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-[#1F7A4D]" aria-hidden="true" />
                <span className="font-display text-2xl font-bold text-[#123B2A] tabular-nums">
                  {deltaStats.reduction >= 0
                    ? `-${formatKg(deltaStats.reduction)}`
                    : `+${formatKg(Math.abs(deltaStats.reduction))}`}
                </span>
                <span className="text-xs text-[#123B2A]">kg/mo</span>
              </div>
              <div className="mt-1 text-xs text-[#123B2A] tabular-nums">
                {formatPercent(Math.abs(deltaStats.reductionPct))}{' '}
                {deltaStats.reduction >= 0 ? 'reduction' : 'increase'}
              </div>
            </Card>

            <Card padding="md">
              <div className="text-xs font-medium text-[#5A665C]">
                Annualized Impact (Est.)
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-2xl font-bold text-[#1F7A4D] tabular-nums">
                  {deltaStats.annualReduction >= 0
                    ? `-${formatKg(deltaStats.annualReduction, 0)}`
                    : `+${formatKg(Math.abs(deltaStats.annualReduction), 0)}`}
                </span>
                <span className="text-xs text-[#5A665C]">kg CO2e/yr</span>
              </div>
            </Card>
          </div>

          {/* Controls + Chart Split */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Simulation Controls */}
            <div className="space-y-6 lg:col-span-6">
              <Card padding="md">
                <CardHeader
                  title="01. Transportation Scenarios"
                  subtitle={`Current primary mode: ${TRANSPORT_MODE_LABELS[latestAssessment.input.transport.primaryMode]}`}
                />
                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="shiftTransit" className="font-medium text-[#123B2A]">
                        Shift primary commute to public transit
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#1F7A4D] tabular-nums">
                        {shiftTransitPct}%
                      </span>
                    </div>
                    <input
                      id="shiftTransit"
                      type="range"
                      min={0}
                      max={100}
                      step={10}
                      value={shiftTransitPct}
                      onChange={(e) => setShiftTransitPct(Number(e.target.value))}
                      className="mt-2 w-full accent-[#1F7A4D] cursor-pointer"
                    />
                    <div className="mt-2 flex items-center gap-2 text-xs">
                      <span className="text-[#5A665C]">Target transit mode:</span>
                      <button
                        type="button"
                        onClick={() => setTransitTarget('bus')}
                        className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                          transitTarget === 'bus'
                            ? 'bg-[#123B2A] text-white'
                            : 'bg-[#F7F8F3] text-[#202820]'
                        }`}
                      >
                        Public Bus
                      </button>
                      <button
                        type="button"
                        onClick={() => setTransitTarget('train')}
                        className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                          transitTarget === 'train'
                            ? 'bg-[#123B2A] text-white'
                            : 'bg-[#F7F8F3] text-[#202820]'
                        }`}
                      >
                        Train / Metro
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="distanceCut" className="font-medium text-[#123B2A]">
                        Reduce daily commute distance (e.g., remote days)
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#1F7A4D] tabular-nums">
                        -{distanceCutPct}%
                      </span>
                    </div>
                    <input
                      id="distanceCut"
                      type="range"
                      min={0}
                      max={60}
                      step={5}
                      value={distanceCutPct}
                      onChange={(e) => setDistanceCutPct(Number(e.target.value))}
                      className="mt-2 w-full accent-[#1F7A4D] cursor-pointer"
                    />
                  </div>

                  {latestAssessment.input.transport.annualFlightKm > 0 ? (
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <label htmlFor="flightCut" className="font-medium text-[#123B2A]">
                          Reduce annual air travel distance
                        </label>
                        <span className="font-mono text-xs font-semibold text-[#1F7A4D] tabular-nums">
                          -{flightCutPct}%
                        </span>
                      </div>
                      <input
                        id="flightCut"
                        type="range"
                        min={0}
                        max={100}
                        step={10}
                        value={flightCutPct}
                        onChange={(e) => setFlightCutPct(Number(e.target.value))}
                        className="mt-2 w-full accent-[#1F7A4D] cursor-pointer"
                      />
                    </div>
                  ) : null}
                </div>
              </Card>

              <Card padding="md">
                <CardHeader
                  title="02. Electricity & Grid Scenarios"
                  subtitle={`Current usage: ${latestAssessment.input.electricity.monthlyKwh} kWh/month`}
                />
                <div className="mt-5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="elecCut" className="font-medium text-[#123B2A]">
                        Reduce monthly electricity consumption
                      </label>
                      <span className="font-mono text-xs font-semibold text-[#1F7A4D] tabular-nums">
                        -{electricityCutPct}%
                      </span>
                    </div>
                    <input
                      id="elecCut"
                      type="range"
                      min={0}
                      max={50}
                      step={5}
                      value={electricityCutPct}
                      onChange={(e) => setElectricityCutPct(Number(e.target.value))}
                      className="mt-2 w-full accent-[#1F7A4D] cursor-pointer"
                    />
                  </div>

                  <div>
                    <label htmlFor="simGrid" className="block text-sm font-medium text-[#123B2A]">
                      Explore electricity source / grid mix
                    </label>
                    <select
                      id="simGrid"
                      value={gridOverride || latestAssessment.input.electricity.gridRegion}
                      onChange={(e) =>
                        setGridOverride(e.target.value as GridRegionId)
                      }
                      className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-sm text-[#202820]"
                    >
                      {Object.entries(GRID_REGION_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </Card>

              <Card padding="md">
                <CardHeader
                  title="03. Lifestyle Scenarios (Approximate)"
                  subtitle="Compare dietary, food waste, shopping, and composting shifts."
                />
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="simDiet" className="block text-xs font-medium text-[#123B2A]">
                      Dietary pattern
                    </label>
                    <select
                      id="simDiet"
                      value={dietOverride || latestAssessment.input.lifestyle.diet}
                      onChange={(e) => setDietOverride(e.target.value as DietType)}
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-xs text-[#202820]"
                    >
                      {Object.entries(DIET_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="simFoodWaste" className="block text-xs font-medium text-[#123B2A]">
                      Food waste habit
                    </label>
                    <select
                      id="simFoodWaste"
                      value={
                        foodWasteOverride || latestAssessment.input.lifestyle.foodWaste
                      }
                      onChange={(e) =>
                        setFoodWasteOverride(e.target.value as FoodWasteLevel)
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-xs text-[#202820]"
                    >
                      {Object.entries(FOOD_WASTE_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="simShopping" className="block text-xs font-medium text-[#123B2A]">
                      Shopping frequency
                    </label>
                    <select
                      id="simShopping"
                      value={
                        shoppingOverride || latestAssessment.input.lifestyle.shopping
                      }
                      onChange={(e) =>
                        setShoppingOverride(e.target.value as ShoppingFrequency)
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-xs text-[#202820]"
                    >
                      {Object.entries(SHOPPING_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="simWaste" className="block text-xs font-medium text-[#123B2A]">
                      Waste management
                    </label>
                    <select
                      id="simWaste"
                      value={wasteOverride || latestAssessment.input.lifestyle.waste}
                      onChange={(e) =>
                        setWasteOverride(e.target.value as WasteManagement)
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-xs text-[#202820]"
                    >
                      {Object.entries(WASTE_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </Card>
            </div>

            {/* Live Comparison Chart & Category Delta Table */}
            <div className="space-y-6 lg:col-span-6">
              <Card padding="md">
                <CardHeader
                  title="Current vs. Simulated Emissions"
                  subtitle="Side-by-side monthly kg CO2e across all three categories."
                />
                <div className="mt-4">
                  <CategoryBarChart
                    assessment={latestAssessment}
                    simulatedAssessment={simulatedAssessment}
                  />
                </div>
              </Card>

              <Card padding="md">
                <CardHeader title="Category-by-Category Comparison" />
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DCE2D8] text-xs text-[#5A665C]">
                        <th className="py-2 pr-3 font-medium">Category</th>
                        <th className="py-2 pr-3 text-right font-medium">Current</th>
                        <th className="py-2 pr-3 text-right font-medium">Simulated</th>
                        <th className="py-2 text-right font-medium">Delta</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE2D8]">
                      {(
                        [
                          ['Transportation', 'transportation'],
                          ['Electricity', 'electricity'],
                          ['Lifestyle (est.)', 'lifestyle'],
                        ] as const
                      ).map(([label, key]) => {
                        const curr = latestAssessment.categories[key].monthlyKgCo2e;
                        const sim = simulatedAssessment.categories[key].monthlyKgCo2e;
                        const diff = sim - curr;
                        return (
                          <tr key={key}>
                            <td className="py-3 pr-3 font-medium text-[#123B2A]">
                              {label}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono text-xs tabular-nums text-[#5A665C]">
                              {formatKg(curr)} kg
                            </td>
                            <td className="py-3 pr-3 text-right font-mono text-xs font-semibold tabular-nums text-[#123B2A]">
                              {formatKg(sim)} kg
                            </td>
                            <td
                              className={`py-3 text-right font-mono text-xs font-semibold tabular-nums ${
                                diff < -0.05
                                  ? 'text-[#1F7A4D]'
                                  : diff > 0.05
                                  ? 'text-[#B42318]'
                                  : 'text-[#5A665C]'
                              }`}
                            >
                              {diff > 0.05
                                ? `+${formatKg(diff)}`
                                : diff < -0.05
                                ? `-${formatKg(Math.abs(diff))}`
                                : '0.0'}{' '}
                              kg
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-5 flex justify-end border-t border-[#DCE2D8] pt-4">
                  <LinkButton href="/recommendations" variant="primary" size="sm">
                    <span>See Actionable Steps</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </LinkButton>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
