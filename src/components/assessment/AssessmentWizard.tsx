'use client';

import React, { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import {
  Car,
  Zap,
  Leaf,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Info,
  AlertCircle,
} from 'lucide-react';
import {
  AssessmentInput,
  DietType,
  DistanceUnit,
  FoodWasteLevel,
  GridRegionId,
  ShoppingFrequency,
  TransportMode,
  WasteManagement,
} from '@/src/types/carbon';
import {
  DIET_LABELS,
  FOOD_WASTE_LABELS,
  GRID_REGION_LABELS,
  OCCUPANCY_APPLICABLE_MODES,
  SHOPPING_LABELS,
  TRANSPORT_MODE_LABELS,
  WASTE_LABELS,
  ZERO_DIRECT_EMISSION_MODES,
} from '@/src/data/emissionFactors';
import {
  validateAssessmentInput,
  validateElectricityInput,
  validateLifestyleInput,
  validateTransportInput,
} from '@/src/utils/validation';
import {
  clearDraftInput,
  DEFAULT_ASSESSMENT_INPUT,
  loadDraftInput,
  saveDraftInput,
} from '@/src/utils/storage';
import { useEcoTrackStore } from '@/src/hooks/useEcoTrackStore';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, title: 'Transportation', icon: Car },
  { id: 2, title: 'Electricity', icon: Zap },
  { id: 3, title: 'Lifestyle', icon: Leaf },
  { id: 4, title: 'Review', icon: CheckCircle2 },
];

const emptySubscribe = () => () => {};

export function AssessmentWizard() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="h-96 animate-pulse rounded-xl border border-[#DCE2D8] bg-white" />
      </div>
    );
  }

  return <AssessmentWizardClient />;
}

function AssessmentWizardClient() {
  const router = useRouter();
  const { submitAssessment, latestAssessment } = useEcoTrackStore();

  const [step, setStep] = useState(1);
  const [input, setInput] = useState<AssessmentInput>(
    () => loadDraftInput() ?? latestAssessment?.input ?? DEFAULT_ASSESSMENT_INPUT
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateInputAndSave = (
    updater: (prev: AssessmentInput) => AssessmentInput
  ) => {
    setInput((prev) => {
      const next = updater(prev);
      saveDraftInput(next);
      return next;
    });
  };

  const updateTransport = <K extends keyof AssessmentInput['transport']>(
    field: K,
    value: AssessmentInput['transport'][K]
  ) => {
    updateInputAndSave((prev) => ({
      ...prev,
      transport: {
        ...prev.transport,
        [field]: value,
      },
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field as string];
      return next;
    });
  };

  const updateElectricity = <K extends keyof AssessmentInput['electricity']>(
    field: K,
    value: AssessmentInput['electricity'][K]
  ) => {
    updateInputAndSave((prev) => ({
      ...prev,
      electricity: {
        ...prev.electricity,
        [field]: value,
      },
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field as string];
      return next;
    });
  };

  const updateLifestyle = <K extends keyof AssessmentInput['lifestyle']>(
    field: K,
    value: AssessmentInput['lifestyle'][K]
  ) => {
    updateInputAndSave((prev) => ({
      ...prev,
      lifestyle: {
        ...prev.lifestyle,
        [field]: value,
      },
    }));
  };

  const handleNext = () => {
    if (step === 1) {
      const check = validateTransportInput(input.transport);
      if (!check.valid) {
        setErrors(check.errors);
        return;
      }
    } else if (step === 2) {
      const check = validateElectricityInput(input.electricity);
      if (!check.valid) {
        setErrors(check.errors);
        return;
      }
    } else if (step === 3) {
      const check = validateLifestyleInput(input.lifestyle);
      if (!check.valid) {
        setErrors(check.errors);
        return;
      }
    }
    setErrors({});
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((s) => Math.max(1, s - 1));
  };

  const handleReset = () => {
    clearDraftInput();
    setInput(DEFAULT_ASSESSMENT_INPUT);
    setErrors({});
    setStep(1);
  };

  const handleCalculate = () => {
    const check = validateAssessmentInput(input);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }
    submitAssessment(input);
    router.push('/results');
  };

  const primaryNeedsOccupancy = OCCUPANCY_APPLICABLE_MODES.has(
    input.transport.primaryMode
  );
  const primaryZeroDirect = ZERO_DIRECT_EMISSION_MODES.has(
    input.transport.primaryMode
  );
  const secondaryNeedsOccupancy =
    input.transport.secondaryMode &&
    OCCUPANCY_APPLICABLE_MODES.has(input.transport.secondaryMode);

  return (
    <div className="mx-auto max-w-4xl">
      {/* Progress Indicator */}
      <nav aria-label="Assessment steps" className="mb-8">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isCurrent = step === s.id;
            const isCompleted = step > s.id;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.id < step) {
                      setErrors({});
                      setStep(s.id);
                    }
                  }}
                  disabled={s.id > step}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                    isCurrent
                      ? 'border-[#123B2A] bg-[#123B2A] text-white'
                      : isCompleted
                      ? 'border-[#C1E4CE] bg-[#DDF3E5]/60 text-[#123B2A] hover:bg-[#DDF3E5] cursor-pointer'
                      : 'border-[#DCE2D8] bg-white text-[#5A665C] cursor-not-allowed opacity-75'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-[11px] opacity-80">Step {s.id} of 4</div>
                    <div className="truncate text-sm font-semibold">{s.title}</div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <Card padding="lg">
        {/* STEP 1: TRANSPORTATION */}
        {step === 1 ? (
          <div className="space-y-6">
            <div className="border-b border-[#DCE2D8] pb-4">
              <h2 className="font-display text-xl font-bold text-[#123B2A]">
                Transportation & Travel
              </h2>
              <p className="mt-1 text-sm text-[#5A665C]">
                Enter your regular commute mode, average daily travel distance, and optional air travel.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="primaryMode"
                  className="block text-sm font-medium text-[#123B2A]"
                >
                  Primary transport mode
                </label>
                <p className="mt-0.5 text-xs text-[#5A665C]">
                  Select the vehicle or transit option you rely on most days.
                </p>
                <select
                  id="primaryMode"
                  value={input.transport.primaryMode}
                  onChange={(e) =>
                    updateTransport('primaryMode', e.target.value as TransportMode)
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm text-[#202820] focus:border-[#1F7A4D]"
                >
                  {Object.entries(TRANSPORT_MODE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="dailyDistance"
                  className="block text-sm font-medium text-[#123B2A]"
                >
                  Average distance on travel days
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="dailyDistance"
                    type="number"
                    min={0}
                    step="0.5"
                    value={input.transport.dailyDistance}
                    onChange={(e) =>
                      updateTransport(
                        'dailyDistance',
                        e.target.value === '' ? 0 : Number(e.target.value)
                      )
                    }
                    className="w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#202820]"
                  />
                  <select
                    aria-label="Distance unit"
                    value={input.transport.unit}
                    onChange={(e) =>
                      updateTransport('unit', e.target.value as DistanceUnit)
                    }
                    className="rounded-lg border border-[#DCE2D8] bg-[#F7F8F3] px-3 py-2.5 text-sm font-medium text-[#123B2A]"
                  >
                    <option value="km">km</option>
                    <option value="miles">miles</option>
                  </select>
                </div>
                {errors.dailyDistance ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {errors.dailyDistance}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="travelDays"
                  className="block text-sm font-medium text-[#123B2A]"
                >
                  Travel days per month
                </label>
                <input
                  id="travelDays"
                  type="number"
                  min={0}
                  max={31}
                  step={1}
                  value={input.transport.travelDaysPerMonth}
                  onChange={(e) =>
                    updateTransport(
                      'travelDaysPerMonth',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#202820]"
                />
                {errors.travelDaysPerMonth ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {errors.travelDaysPerMonth}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-[#5A665C]">
                    Typical work/study month is 20–24 days.
                  </p>
                )}
              </div>

              {primaryNeedsOccupancy ? (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="occupancy"
                    className="block text-sm font-medium text-[#123B2A]"
                  >
                    Average vehicle occupancy (including driver)
                  </label>
                  <p className="mt-0.5 text-xs text-[#5A665C]">
                    Shared rides divide direct vehicle emissions equally across passengers.
                  </p>
                  <input
                    id="occupancy"
                    type="number"
                    min={1}
                    max={10}
                    step={1}
                    value={input.transport.occupancy}
                    onChange={(e) =>
                      updateTransport(
                        'occupancy',
                        e.target.value === '' ? 1 : Number(e.target.value)
                      )
                    }
                    className="mt-2 w-full max-w-xs rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#202820]"
                  />
                  {errors.occupancy ? (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                      <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {errors.occupancy}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {primaryZeroDirect ? (
                <div className="sm:col-span-2 rounded-lg bg-[#DDF3E5]/55 px-4 py-3 text-xs text-[#123B2A] flex items-start gap-2.5">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#1F7A4D]" aria-hidden="true" />
                  <span>
                    {TRANSPORT_MODE_LABELS[input.transport.primaryMode]} produces 0 kg CO2e in direct operational transport emissions, so vehicle occupancy is not required.
                  </span>
                </div>
              ) : null}
            </div>

            {/* Optional Secondary Transport */}
            <div className="border-t border-[#DCE2D8] pt-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#123B2A]">
                    Secondary regular transport (optional)
                  </h3>
                  <p className="text-xs text-[#5A665C]">
                    Add weekend trips or a feeder transit leg if applicable.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={input.transport.hasSecondaryMode}
                  onClick={() =>
                    updateTransport(
                      'hasSecondaryMode',
                      !input.transport.hasSecondaryMode
                    )
                  }
                  className={cn(
                    'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    input.transport.hasSecondaryMode
                      ? 'border-[#123B2A] bg-[#123B2A] text-white'
                      : 'border-[#DCE2D8] bg-white text-[#123B2A]'
                  )}
                >
                  {input.transport.hasSecondaryMode ? 'Enabled' : 'Add Secondary'}
                </button>
              </div>

              {input.transport.hasSecondaryMode ? (
                <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl bg-[#F7F8F3] p-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="secondaryMode"
                      className="block text-xs font-medium text-[#123B2A]"
                    >
                      Secondary mode
                    </label>
                    <select
                      id="secondaryMode"
                      value={input.transport.secondaryMode ?? 'bus'}
                      onChange={(e) =>
                        updateTransport(
                          'secondaryMode',
                          e.target.value as TransportMode
                        )
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-sm text-[#202820]"
                    >
                      {Object.entries(TRANSPORT_MODE_LABELS).map(([val, label]) => (
                        <option key={val} value={val}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="secondaryDistance"
                      className="block text-xs font-medium text-[#123B2A]"
                    >
                      Daily distance ({input.transport.unit})
                    </label>
                    <input
                      id="secondaryDistance"
                      type="number"
                      min={0}
                      step="0.5"
                      value={input.transport.secondaryDailyDistance ?? 0}
                      onChange={(e) =>
                        updateTransport(
                          'secondaryDailyDistance',
                          e.target.value === '' ? 0 : Number(e.target.value)
                        )
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-sm tabular-nums text-[#202820]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="secondaryDays"
                      className="block text-xs font-medium text-[#123B2A]"
                    >
                      Days per month
                    </label>
                    <input
                      id="secondaryDays"
                      type="number"
                      min={0}
                      max={31}
                      value={input.transport.secondaryTravelDaysPerMonth ?? 0}
                      onChange={(e) =>
                        updateTransport(
                          'secondaryTravelDaysPerMonth',
                          e.target.value === '' ? 0 : Number(e.target.value)
                        )
                      }
                      className="mt-1.5 w-full rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-sm tabular-nums text-[#202820]"
                    />
                  </div>

                  {secondaryNeedsOccupancy ? (
                    <div className="sm:col-span-3">
                      <label
                        htmlFor="secondaryOccupancy"
                        className="block text-xs font-medium text-[#123B2A]"
                      >
                        Secondary vehicle occupancy
                      </label>
                      <input
                        id="secondaryOccupancy"
                        type="number"
                        min={1}
                        max={10}
                        value={input.transport.secondaryOccupancy ?? 1}
                        onChange={(e) =>
                          updateTransport(
                            'secondaryOccupancy',
                            e.target.value === '' ? 1 : Number(e.target.value)
                          )
                        }
                        className="mt-1.5 w-32 rounded-lg border border-[#DCE2D8] bg-white px-3 py-2 text-sm tabular-nums text-[#202820]"
                      />
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Optional Flight Information */}
            <div className="border-t border-[#DCE2D8] pt-5">
              <label
                htmlFor="annualFlightKm"
                className="block text-sm font-medium text-[#123B2A]"
              >
                Optional annual air travel distance (km/year)
              </label>
              <p className="mt-0.5 text-xs text-[#5A665C]">
                Leave 0 if you did not fly. Annual distance is divided by 12 to show monthly amortized impact (e.g., Delhi–Bengaluru round trip ≈ 3,480 km).
              </p>
              <input
                id="annualFlightKm"
                type="number"
                min={0}
                step={50}
                value={input.transport.annualFlightKm}
                onChange={(e) =>
                  updateTransport(
                    'annualFlightKm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                className="mt-2 w-full max-w-xs rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#202820]"
              />
              {errors.annualFlightKm ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {errors.annualFlightKm}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* STEP 2: ELECTRICITY */}
        {step === 2 ? (
          <div className="space-y-6">
            <div className="border-b border-[#DCE2D8] pb-4">
              <h2 className="font-display text-xl font-bold text-[#123B2A]">
                Household Electricity Consumption
              </h2>
              <p className="mt-1 text-sm text-[#5A665C]">
                Enter the actual monthly units (kWh) from your electricity bill—no appliance guesswork required.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="monthlyKwh"
                  className="block text-sm font-medium text-[#123B2A]"
                >
                  Monthly household electricity (kWh / units)
                </label>
                <p className="mt-0.5 text-xs text-[#5A665C]">
                  1 electricity bill unit = 1 kWh. Enter 0 if off-grid.
                </p>
                <input
                  id="monthlyKwh"
                  type="number"
                  min={0}
                  step={5}
                  value={input.electricity.monthlyKwh}
                  onChange={(e) =>
                    updateElectricity(
                      'monthlyKwh',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#202820]"
                />
                {errors.monthlyKwh ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {errors.monthlyKwh}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="householdSize"
                  className="block text-sm font-medium text-[#123B2A]"
                >
                  People in household
                </label>
                <p className="mt-0.5 text-xs text-[#5A665C]">
                  Used to compute your personal per-capita electricity share without double-counting family members.
                </p>
                <input
                  id="householdSize"
                  type="number"
                  min={1}
                  max={30}
                  step={1}
                  value={input.electricity.householdSize}
                  onChange={(e) =>
                    updateElectricity(
                      'householdSize',
                      e.target.value === '' ? 1 : Number(e.target.value)
                    )
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#202820]"
                />
                {errors.householdSize ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B42318]">
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    {errors.householdSize}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="gridRegion"
                  className="block text-sm font-medium text-[#123B2A]"
                >
                  Electricity grid region / source
                </label>
                <p className="mt-0.5 text-xs text-[#5A665C]">
                  Grid intensity determines CO2 emitted per kWh consumed (and also powers Electric Car calculations if selected).
                </p>
                <select
                  id="gridRegion"
                  value={input.electricity.gridRegion}
                  onChange={(e) =>
                    updateElectricity('gridRegion', e.target.value as GridRegionId)
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm text-[#202820]"
                >
                  {Object.entries(GRID_REGION_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 3: LIFESTYLE */}
        {step === 3 ? (
          <div className="space-y-6">
            <div className="border-b border-[#DCE2D8] pb-4">
              <h2 className="font-display text-xl font-bold text-[#123B2A]">
                Daily Lifestyle Habits
              </h2>
              <p className="mt-1 text-sm text-[#5A665C]">
                Four high-level choices capturing diet, food spoilage, shopping, and waste management.
              </p>
            </div>

            <div className="rounded-lg bg-[#DDF3E5]/55 px-4 py-3 text-xs text-[#123B2A] flex items-start gap-2.5">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#1F7A4D]" aria-hidden="true" />
              <span>
                Transparency note: Unlike metered electricity bills or travel distances, lifestyle values are approximate activity-tier estimates derived from published academic and government consumption studies.
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="diet" className="block text-sm font-medium text-[#123B2A]">
                  Dietary pattern
                </label>
                <select
                  id="diet"
                  value={input.lifestyle.diet}
                  onChange={(e) => updateLifestyle('diet', e.target.value as DietType)}
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm text-[#202820]"
                >
                  {Object.entries(DIET_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="foodWaste" className="block text-sm font-medium text-[#123B2A]">
                  Food waste & packaged delivery
                </label>
                <select
                  id="foodWaste"
                  value={input.lifestyle.foodWaste}
                  onChange={(e) =>
                    updateLifestyle('foodWaste', e.target.value as FoodWasteLevel)
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm text-[#202820]"
                >
                  {Object.entries(FOOD_WASTE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="shopping" className="block text-sm font-medium text-[#123B2A]">
                  Shopping & discretionary goods
                </label>
                <select
                  id="shopping"
                  value={input.lifestyle.shopping}
                  onChange={(e) =>
                    updateLifestyle('shopping', e.target.value as ShoppingFrequency)
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm text-[#202820]"
                >
                  {Object.entries(SHOPPING_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="waste" className="block text-sm font-medium text-[#123B2A]">
                  Household waste management
                </label>
                <select
                  id="waste"
                  value={input.lifestyle.waste}
                  onChange={(e) =>
                    updateLifestyle('waste', e.target.value as WasteManagement)
                  }
                  className="mt-2 w-full rounded-lg border border-[#DCE2D8] bg-white px-3.5 py-2.5 text-sm text-[#202820]"
                >
                  {Object.entries(WASTE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        ) : null}

        {/* STEP 4: REVIEW & CALCULATE */}
        {step === 4 ? (
          <div className="space-y-6">
            <div className="border-b border-[#DCE2D8] pb-4">
              <h2 className="font-display text-xl font-bold text-[#123B2A]">
                Review Your Assessment Inputs
              </h2>
              <p className="mt-1 text-sm text-[#5A665C]">
                Verify your responses before running the carbon footprint calculation engine.
              </p>
            </div>

            <div className="divide-y divide-[#DCE2D8] rounded-xl border border-[#DCE2D8] bg-[#F7F8F3]/60">
              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <div className="text-xs font-medium text-[#5A665C]">
                    01. Transportation
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#123B2A]">
                    {TRANSPORT_MODE_LABELS[input.transport.primaryMode]} ·{' '}
                    <span className="tabular-nums">
                      {input.transport.dailyDistance} {input.transport.unit}/day
                    </span>{' '}
                    × <span className="tabular-nums">{input.transport.travelDaysPerMonth}</span> days/mo
                    {primaryNeedsOccupancy
                      ? ` · Occupancy ${input.transport.occupancy}`
                      : ''}
                  </p>
                  {input.transport.hasSecondaryMode && input.transport.secondaryMode ? (
                    <p className="mt-0.5 text-xs text-[#5A665C]">
                      Secondary: {TRANSPORT_MODE_LABELS[input.transport.secondaryMode]} ·{' '}
                      {input.transport.secondaryDailyDistance ?? 0} {input.transport.unit}/day ×{' '}
                      {input.transport.secondaryTravelDaysPerMonth ?? 0} days/mo
                    </p>
                  ) : null}
                  {input.transport.annualFlightKm > 0 ? (
                    <p className="mt-0.5 text-xs text-[#5A665C]">
                      Flights: {input.transport.annualFlightKm} km/year (amortized monthly)
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-[#1F7A4D] hover:underline cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <div className="text-xs font-medium text-[#5A665C]">
                    02. Household Electricity
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#123B2A]">
                    <span className="tabular-nums">{input.electricity.monthlyKwh}</span> kWh/month ·
                    Shared across <span className="tabular-nums">{input.electricity.householdSize}</span>{' '}
                    person(s)
                  </p>
                  <p className="mt-0.5 text-xs text-[#5A665C]">
                    {GRID_REGION_LABELS[input.electricity.gridRegion]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-[#1F7A4D] hover:underline cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <div className="text-xs font-medium text-[#5A665C]">
                    03. Daily Lifestyle (Approximate Estimate)
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#123B2A]">
                    {DIET_LABELS[input.lifestyle.diet]}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5A665C]">
                    Food waste: {input.lifestyle.foodWaste} · Shopping: {input.lifestyle.shopping} ·
                    Waste: {input.lifestyle.waste.replace('_', ' ')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-semibold text-[#1F7A4D] hover:underline cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Wizard Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE2D8] pt-5">
          <div className="flex items-center gap-2">
            {step > 1 ? (
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
            ) : (
              <Button variant="ghost" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset Defaults</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            {step < 4 ? (
              <Button variant="primary" onClick={handleNext}>
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="secondary" size="lg" onClick={handleCalculate}>
                <span>Calculate Footprint</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
