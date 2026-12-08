import {
  AppliedFactorSummary,
  AssessmentInput,
  CategoryCalculationResult,
  DistanceUnit,
  ElectricityInput,
  EmissionCategory,
  EmissionFactorRecord,
  FullAssessmentResult,
  GridRegionId,
  LifestyleInput,
  SimulationOverrides,
  SubBreakdownItem,
  TransportInput,
  TransportMode,
} from '@/src/types/carbon';
import {
  EMISSION_FACTORS,
  EV_KWH_PER_KM,
  MILES_TO_KM,
  MONTHS_PER_YEAR,
  OCCUPANCY_APPLICABLE_MODES,
  TRANSPORT_MODE_LABELS,
} from '@/src/data/emissionFactors';

export const ASSESSMENT_SCHEMA_VERSION = 1;

export function convertToKm(distance: number, unit: DistanceUnit): number {
  if (!Number.isFinite(distance) || distance < 0) {
    throw new Error('Distance must be a non-negative finite number.');
  }
  return unit === 'miles' ? distance * MILES_TO_KM : distance;
}

export function calculateAnnualProjection(monthlyKg: number): number {
  if (!Number.isFinite(monthlyKg) || monthlyKg < 0) {
    return 0;
  }
  return monthlyKg * MONTHS_PER_YEAR;
}

function toAppliedSummary(factor: EmissionFactorRecord): AppliedFactorSummary {
  return {
    factorId: factor.id,
    label: factor.label,
    value: factor.value,
    unit: factor.unit,
    gasScope: factor.gasScope,
    sourceOrg: factor.sourceOrg,
    referenceYear: factor.referenceYear,
  };
}

function getTransportFactorKey(mode: TransportMode): string {
  return `transport_${mode}`;
}

function getGridFactorKey(region: GridRegionId): string {
  return `electricity_${region}`;
}

function computeTransportLeg(
  mode: TransportMode,
  dailyDistance: number,
  unit: DistanceUnit,
  travelDaysPerMonth: number,
  occupancy: number,
  gridFactor: EmissionFactorRecord,
  factors: Record<string, EmissionFactorRecord>
): {
  monthlyKgCo2e: number;
  factor: EmissionFactorRecord | undefined;
  detail: string;
} {
  const factor = factors[getTransportFactorKey(mode)];
  if (!factor) {
    return { monthlyKgCo2e: 0, factor: undefined, detail: 'Factor unavailable' };
  }

  const dailyKm = convertToKm(dailyDistance, unit);
  const monthlyKm = dailyKm * travelDaysPerMonth;

  if (monthlyKm === 0 || factor.value === 0) {
    return {
      monthlyKgCo2e: 0,
      factor,
      detail: `${monthlyKm.toFixed(1)} km/month · 0 direct emissions`,
    };
  }

  const safeOccupancy = OCCUPANCY_APPLICABLE_MODES.has(mode)
    ? Math.max(1, occupancy)
    : 1;

  if (mode === 'electric_car') {
    const monthlyKwh = monthlyKm * EV_KWH_PER_KM;
    const rawKg = (monthlyKwh * gridFactor.value) / safeOccupancy;
    return {
      monthlyKgCo2e: rawKg,
      factor,
      detail: `${monthlyKm.toFixed(1)} km/mo × ${EV_KWH_PER_KM} kWh/km × ${gridFactor.value} kg/kWh ÷ ${safeOccupancy} occ.`,
    };
  }

  const rawKg = OCCUPANCY_APPLICABLE_MODES.has(mode)
    ? (monthlyKm * factor.value) / safeOccupancy
    : monthlyKm * factor.value;

  const occupancyNote = OCCUPANCY_APPLICABLE_MODES.has(mode)
    ? ` ÷ ${safeOccupancy} occ.`
    : ' (per-passenger factor)';

  return {
    monthlyKgCo2e: rawKg,
    factor,
    detail: `${monthlyKm.toFixed(1)} km/mo × ${factor.value} ${factor.unit}${occupancyNote}`,
  };
}

export function calculateTransportationEmissions(
  input: TransportInput,
  gridRegion: GridRegionId,
  factors: Record<string, EmissionFactorRecord> = EMISSION_FACTORS
): CategoryCalculationResult {
  const gridFactor = factors[getGridFactorKey(gridRegion)];
  const primaryFactor = factors[getTransportFactorKey(input.primaryMode)];

  if (!primaryFactor || !gridFactor) {
    return {
      category: 'transportation',
      monthlyKgCo2e: 0,
      annualKgCo2e: 0,
      status: 'unavailable',
      errorReason: !primaryFactor
        ? `Emission factor unavailable for mode: ${input.primaryMode}`
        : `Electricity grid factor unavailable for EV/grid reference: ${gridRegion}`,
      isApproximate: false,
      gasScopeNote: 'Unavailable',
      appliedFactors: [],
      assumptions: [],
      subBreakdown: [],
    };
  }

  const appliedFactorsMap = new Map<string, AppliedFactorSummary>();
  const assumptions: string[] = [];
  const subBreakdown: SubBreakdownItem[] = [];

  const primaryLeg = computeTransportLeg(
    input.primaryMode,
    input.dailyDistance,
    input.unit,
    input.travelDaysPerMonth,
    input.occupancy,
    gridFactor,
    factors
  );

  appliedFactorsMap.set(primaryFactor.id, toAppliedSummary(primaryFactor));
  if (input.primaryMode === 'electric_car') {
    appliedFactorsMap.set(gridFactor.id, toAppliedSummary(gridFactor));
  }
  assumptions.push(primaryFactor.assumptions);
  subBreakdown.push({
    label: `Primary: ${TRANSPORT_MODE_LABELS[input.primaryMode] ?? input.primaryMode}`,
    monthlyKgCo2e: primaryLeg.monthlyKgCo2e,
    detail: primaryLeg.detail,
  });

  let secondaryMonthly = 0;
  if (input.hasSecondaryMode && input.secondaryMode) {
    const secFactor = factors[getTransportFactorKey(input.secondaryMode)];
    if (!secFactor) {
      return {
        category: 'transportation',
        monthlyKgCo2e: 0,
        annualKgCo2e: 0,
        status: 'unavailable',
        errorReason: `Emission factor unavailable for secondary mode: ${input.secondaryMode}`,
        isApproximate: false,
        gasScopeNote: 'Unavailable',
        appliedFactors: Array.from(appliedFactorsMap.values()),
        assumptions,
        subBreakdown,
      };
    }

    const secLeg = computeTransportLeg(
      input.secondaryMode,
      input.secondaryDailyDistance ?? 0,
      input.unit,
      input.secondaryTravelDaysPerMonth ?? 0,
      input.secondaryOccupancy ?? 1,
      gridFactor,
      factors
    );
    secondaryMonthly = secLeg.monthlyKgCo2e;
    appliedFactorsMap.set(secFactor.id, toAppliedSummary(secFactor));
    if (input.secondaryMode === 'electric_car') {
      appliedFactorsMap.set(gridFactor.id, toAppliedSummary(gridFactor));
    }
    if (!assumptions.includes(secFactor.assumptions)) {
      assumptions.push(secFactor.assumptions);
    }
    subBreakdown.push({
      label: `Secondary: ${TRANSPORT_MODE_LABELS[input.secondaryMode] ?? input.secondaryMode}`,
      monthlyKgCo2e: secLeg.monthlyKgCo2e,
      detail: secLeg.detail,
    });
  }

  let flightMonthly = 0;
  if (input.annualFlightKm > 0) {
    const flightFactor = factors.transport_flight_short_medium;
    if (!flightFactor) {
      return {
        category: 'transportation',
        monthlyKgCo2e: 0,
        annualKgCo2e: 0,
        status: 'unavailable',
        errorReason: 'Aviation emission factor unavailable.',
        isApproximate: false,
        gasScopeNote: 'Unavailable',
        appliedFactors: Array.from(appliedFactorsMap.values()),
        assumptions,
        subBreakdown,
      };
    }
    const monthlyFlightKm = input.annualFlightKm / MONTHS_PER_YEAR;
    flightMonthly = monthlyFlightKm * flightFactor.value;
    appliedFactorsMap.set(flightFactor.id, toAppliedSummary(flightFactor));
    assumptions.push(flightFactor.assumptions);
    subBreakdown.push({
      label: 'Air travel (amortized monthly)',
      monthlyKgCo2e: flightMonthly,
      detail: `${input.annualFlightKm.toFixed(0)} km/yr ÷ 12 × ${flightFactor.value} kg CO2e/pkm`,
    });
  }

  const totalMonthly = primaryLeg.monthlyKgCo2e + secondaryMonthly + flightMonthly;

  return {
    category: 'transportation',
    monthlyKgCo2e: totalMonthly,
    annualKgCo2e: calculateAnnualProjection(totalMonthly),
    status: 'calculated',
    isApproximate: false,
    gasScopeNote:
      'Mixed CO2 (India 2W/Bus/Rail) and CO2e (Cars/Aviation) per source publication standards.',
    appliedFactors: Array.from(appliedFactorsMap.values()),
    assumptions,
    subBreakdown,
  };
}

export function calculateElectricityEmissions(
  input: ElectricityInput,
  factors: Record<string, EmissionFactorRecord> = EMISSION_FACTORS
): CategoryCalculationResult {
  const gridFactor = factors[getGridFactorKey(input.gridRegion)];
  if (!gridFactor) {
    return {
      category: 'electricity',
      monthlyKgCo2e: 0,
      annualKgCo2e: 0,
      status: 'unavailable',
      errorReason: `Electricity grid factor unavailable for region: ${input.gridRegion}`,
      isApproximate: false,
      gasScopeNote: 'Unavailable',
      appliedFactors: [],
      assumptions: [],
      subBreakdown: [],
    };
  }

  const safeHouseholdSize = Math.max(1, Math.round(input.householdSize));
  const householdMonthly = input.monthlyKwh * gridFactor.value;
  const perPersonMonthly = householdMonthly / safeHouseholdSize;

  return {
    category: 'electricity',
    monthlyKgCo2e: perPersonMonthly,
    annualKgCo2e: calculateAnnualProjection(perPersonMonthly),
    householdMonthlyKgCo2e: householdMonthly,
    status: 'calculated',
    isApproximate: false,
    gasScopeNote: `Grid factor reports ${gridFactor.gasScope} (${gridFactor.boundary}).`,
    appliedFactors: [toAppliedSummary(gridFactor)],
    assumptions: [
      gridFactor.assumptions,
      `Per-person electricity share divides total household consumption (${input.monthlyKwh} kWh) equally across ${safeHouseholdSize} household member(s).`,
    ],
    subBreakdown: [
      {
        label: 'Personal electricity share',
        monthlyKgCo2e: perPersonMonthly,
        detail: `${input.monthlyKwh.toFixed(1)} kWh × ${gridFactor.value} ${gridFactor.unit} ÷ ${safeHouseholdSize} person(s)`,
      },
    ],
  };
}

export function calculateLifestyleEmissions(
  input: LifestyleInput,
  factors: Record<string, EmissionFactorRecord> = EMISSION_FACTORS
): CategoryCalculationResult {
  const dietFactor = factors[`lifestyle_diet_${input.diet}`];
  const foodWasteFactor = factors[`lifestyle_food_waste_${input.foodWaste}`];
  const shoppingFactor = factors[`lifestyle_shopping_${input.shopping}`];
  const wasteFactor = factors[`lifestyle_waste_${input.waste}`];

  if (!dietFactor || !foodWasteFactor || !shoppingFactor || !wasteFactor) {
    return {
      category: 'lifestyle',
      monthlyKgCo2e: 0,
      annualKgCo2e: 0,
      status: 'unavailable',
      errorReason: 'One or more lifestyle activity factors are unavailable.',
      isApproximate: true,
      gasScopeNote: 'Unavailable',
      appliedFactors: [],
      assumptions: [],
      subBreakdown: [],
    };
  }

  const totalMonthly =
    dietFactor.value +
    foodWasteFactor.value +
    shoppingFactor.value +
    wasteFactor.value;

  return {
    category: 'lifestyle',
    monthlyKgCo2e: totalMonthly,
    annualKgCo2e: calculateAnnualProjection(totalMonthly),
    status: 'calculated',
    isApproximate: true,
    gasScopeNote:
      'Approximate consumption-based CO2e estimates derived from published dietary, food-waste, retail, and MSW benchmarks.',
    appliedFactors: [
      toAppliedSummary(dietFactor),
      toAppliedSummary(foodWasteFactor),
      toAppliedSummary(shoppingFactor),
      toAppliedSummary(wasteFactor),
    ],
    assumptions: [
      'Lifestyle values are activity-tier estimates (CO2e) rather than metered direct measurements.',
      dietFactor.assumptions,
      wasteFactor.assumptions,
    ],
    subBreakdown: [
      {
        label: `Diet: ${dietFactor.label}`,
        monthlyKgCo2e: dietFactor.value,
        detail: dietFactor.methodologyNotes,
      },
      {
        label: `Food waste: ${foodWasteFactor.label}`,
        monthlyKgCo2e: foodWasteFactor.value,
        detail: foodWasteFactor.methodologyNotes,
      },
      {
        label: `Goods & shopping: ${shoppingFactor.label}`,
        monthlyKgCo2e: shoppingFactor.value,
        detail: shoppingFactor.methodologyNotes,
      },
      {
        label: `Household waste: ${wasteFactor.label}`,
        monthlyKgCo2e: wasteFactor.value,
        detail: wasteFactor.methodologyNotes,
      },
    ],
  };
}

export function calculateTotalEmissions(categories: {
  transportation: CategoryCalculationResult;
  electricity: CategoryCalculationResult;
  lifestyle: CategoryCalculationResult;
}): {
  totalMonthlyKgCo2e: number;
  totalAnnualKgCo2e: number;
  highestCategory: EmissionCategory;
  highestCategorySharePct: number;
  status: 'calculated' | 'partial' | 'unavailable';
} {
  const list = [
    categories.transportation,
    categories.electricity,
    categories.lifestyle,
  ];
  const calculated = list.filter((c) => c.status === 'calculated');

  const status: 'calculated' | 'partial' | 'unavailable' =
    calculated.length === 3
      ? 'calculated'
      : calculated.length > 0
      ? 'partial'
      : 'unavailable';

  const totalMonthlyKgCo2e =
    categories.transportation.monthlyKgCo2e +
    categories.electricity.monthlyKgCo2e +
    categories.lifestyle.monthlyKgCo2e;

  const totalAnnualKgCo2e = calculateAnnualProjection(totalMonthlyKgCo2e);

  let highest = categories.transportation;
  for (const cat of list) {
    if (cat.monthlyKgCo2e > highest.monthlyKgCo2e) {
      highest = cat;
    }
  }

  const highestCategorySharePct =
    totalMonthlyKgCo2e > 0
      ? (highest.monthlyKgCo2e / totalMonthlyKgCo2e) * 100
      : 0;

  return {
    totalMonthlyKgCo2e,
    totalAnnualKgCo2e,
    highestCategory: highest.category,
    highestCategorySharePct,
    status,
  };
}

export function calculateAssessment(
  input: AssessmentInput,
  options?: {
    id?: string;
    createdAt?: string;
    factors?: Record<string, EmissionFactorRecord>;
  }
): FullAssessmentResult {
  const factors = options?.factors ?? EMISSION_FACTORS;

  const transportation = calculateTransportationEmissions(
    input.transport,
    input.electricity.gridRegion,
    factors
  );
  const electricity = calculateElectricityEmissions(input.electricity, factors);
  const lifestyle = calculateLifestyleEmissions(input.lifestyle, factors);

  const summary = calculateTotalEmissions({
    transportation,
    electricity,
    lifestyle,
  });

  return {
    id: options?.id ?? `eco_${Date.now()}`,
    schemaVersion: ASSESSMENT_SCHEMA_VERSION,
    createdAt: options?.createdAt ?? new Date().toISOString(),
    input,
    categories: {
      transportation,
      electricity,
      lifestyle,
    },
    ...summary,
  };
}

/**
 * Applies What-If simulation overrides to a baseline AssessmentInput and recalculates
 * through the exact same calculation engine—never using fabricated delta formulas.
 */
export function buildSimulatedInput(
  baseline: AssessmentInput,
  overrides: SimulationOverrides
): AssessmentInput {
  const primaryDistMult = overrides.primaryDistanceMultiplier ?? 1;
  const shiftShare = overrides.shiftShareToPublicTransit ?? 0;
  const keptPrimaryShare = Math.max(0, 1 - shiftShare);

  const basePrimaryDaily = baseline.transport.dailyDistance * primaryDistMult;
  const shiftedDaily = basePrimaryDaily * shiftShare;
  const remainingPrimaryDaily = basePrimaryDaily * keptPrimaryShare;

  const transitMode = overrides.publicTransitTarget ?? 'bus';

  let hasSecondaryMode = baseline.transport.hasSecondaryMode;
  let secondaryMode = baseline.transport.secondaryMode;
  let secondaryDailyDistance = baseline.transport.secondaryDailyDistance;
  let secondaryTravelDaysPerMonth = baseline.transport.secondaryTravelDaysPerMonth;
  let secondaryOccupancy = baseline.transport.secondaryOccupancy;

  if (shiftShare > 0 && shiftedDaily > 0) {
    // Model shifted trips cleanly via secondary mode if none was active, or add transit distance if secondary matches
    if (!hasSecondaryMode || secondaryMode === transitMode) {
      hasSecondaryMode = true;
      secondaryMode = transitMode;
      secondaryDailyDistance = (hasSecondaryMode && baseline.transport.secondaryMode === transitMode
        ? baseline.transport.secondaryDailyDistance ?? 0
        : 0) + shiftedDaily;
      secondaryTravelDaysPerMonth = baseline.transport.travelDaysPerMonth;
      secondaryOccupancy = 1;
    } else {
      // Replace secondary leg for simulation clarity when shifting primary mode trips
      hasSecondaryMode = true;
      secondaryMode = transitMode;
      secondaryDailyDistance = shiftedDaily;
      secondaryTravelDaysPerMonth = baseline.transport.travelDaysPerMonth;
      secondaryOccupancy = 1;
    }
  }

  return {
    transport: {
      ...baseline.transport,
      primaryMode: overrides.primaryMode ?? baseline.transport.primaryMode,
      dailyDistance: remainingPrimaryDaily,
      hasSecondaryMode,
      secondaryMode,
      secondaryDailyDistance,
      secondaryTravelDaysPerMonth,
      secondaryOccupancy,
      annualFlightKm:
        baseline.transport.annualFlightKm *
        (overrides.annualFlightKmMultiplier ?? 1),
    },
    electricity: {
      ...baseline.electricity,
      monthlyKwh:
        baseline.electricity.monthlyKwh * (overrides.electricityMultiplier ?? 1),
      gridRegion: overrides.gridRegion ?? baseline.electricity.gridRegion,
    },
    lifestyle: {
      diet: overrides.diet ?? baseline.lifestyle.diet,
      foodWaste: overrides.foodWaste ?? baseline.lifestyle.foodWaste,
      shopping: overrides.shopping ?? baseline.lifestyle.shopping,
      waste: overrides.waste ?? baseline.lifestyle.waste,
    },
  };
}
