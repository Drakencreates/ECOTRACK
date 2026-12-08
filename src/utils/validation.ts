import {
  AssessmentInput,
  ElectricityInput,
  LifestyleInput,
  TransportInput,
} from '@/src/types/carbon';
import {
  OCCUPANCY_APPLICABLE_MODES,
  ZERO_DIRECT_EMISSION_MODES,
} from '@/src/data/emissionFactors';

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

function isFiniteNonNegative(val: unknown): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0;
}

export function validateTransportInput(input: TransportInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.primaryMode) {
    errors.primaryMode = 'Select a primary transport mode.';
  }

  if (!isFiniteNonNegative(input.dailyDistance) || input.dailyDistance > 2000) {
    errors.dailyDistance = 'Enter a valid daily distance between 0 and 2,000.';
  }

  if (
    !isFiniteNonNegative(input.travelDaysPerMonth) ||
    input.travelDaysPerMonth > 31
  ) {
    errors.travelDaysPerMonth = 'Travel days per month must be between 0 and 31.';
  }

  if (OCCUPANCY_APPLICABLE_MODES.has(input.primaryMode)) {
    if (
      typeof input.occupancy !== 'number' ||
      !Number.isFinite(input.occupancy) ||
      input.occupancy < 1 ||
      input.occupancy > 10
    ) {
      errors.occupancy = 'Vehicle occupancy must be between 1 and 10 passengers.';
    }
  }

  if (input.hasSecondaryMode) {
    if (!input.secondaryMode) {
      errors.secondaryMode = 'Select a secondary transport mode or disable it.';
    }
    if (
      !isFiniteNonNegative(input.secondaryDailyDistance) ||
      (input.secondaryDailyDistance ?? 0) > 2000
    ) {
      errors.secondaryDailyDistance =
        'Enter a valid secondary daily distance between 0 and 2,000.';
    }
    if (
      !isFiniteNonNegative(input.secondaryTravelDaysPerMonth) ||
      (input.secondaryTravelDaysPerMonth ?? 0) > 31
    ) {
      errors.secondaryTravelDaysPerMonth =
        'Secondary travel days per month must be between 0 and 31.';
    }
    if (
      input.secondaryMode &&
      OCCUPANCY_APPLICABLE_MODES.has(input.secondaryMode) &&
      (typeof input.secondaryOccupancy !== 'number' ||
        !Number.isFinite(input.secondaryOccupancy) ||
        input.secondaryOccupancy < 1 ||
        input.secondaryOccupancy > 10)
    ) {
      errors.secondaryOccupancy =
        'Secondary vehicle occupancy must be between 1 and 10.';
    }
  }

  if (!isFiniteNonNegative(input.annualFlightKm) || input.annualFlightKm > 500000) {
    errors.annualFlightKm =
      'Annual flight distance must be 0 or greater (up to 500,000 km).';
  }

  if (
    ZERO_DIRECT_EMISSION_MODES.has(input.primaryMode) &&
    input.dailyDistance < 0
  ) {
    errors.dailyDistance = 'Distance cannot be negative.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateElectricityInput(
  input: ElectricityInput
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isFiniteNonNegative(input.monthlyKwh) || input.monthlyKwh > 50000) {
    errors.monthlyKwh =
      'Monthly electricity consumption must be between 0 and 50,000 kWh.';
  }

  if (
    typeof input.householdSize !== 'number' ||
    !Number.isFinite(input.householdSize) ||
    !Number.isInteger(input.householdSize) ||
    input.householdSize < 1 ||
    input.householdSize > 30
  ) {
    errors.householdSize = 'Household size must be a whole number between 1 and 30.';
  }

  if (!input.gridRegion) {
    errors.gridRegion = 'Select an electricity grid region.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLifestyleInput(input: LifestyleInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.diet) errors.diet = 'Select a dietary pattern.';
  if (!input.foodWaste) errors.foodWaste = 'Select a food waste habit.';
  if (!input.shopping) errors.shopping = 'Select a shopping frequency.';
  if (!input.waste) errors.waste = 'Select a waste management habit.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateAssessmentInput(input: AssessmentInput): ValidationResult {
  const t = validateTransportInput(input.transport);
  const e = validateElectricityInput(input.electricity);
  const l = validateLifestyleInput(input.lifestyle);

  const errors = {
    ...t.errors,
    ...e.errors,
    ...l.errors,
  };

  return {
    valid: t.valid && e.valid && l.valid,
    errors,
  };
}
