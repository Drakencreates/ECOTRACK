import { describe, it, expect } from 'vitest';
import {
  buildSimulatedInput,
  calculateAnnualProjection,
  calculateAssessment,
  calculateElectricityEmissions,
  calculateLifestyleEmissions,
  calculateTotalEmissions,
  calculateTransportationEmissions,
  convertToKm,
} from '@/src/utils/calculations';
import {
  validateAssessmentInput,
  validateElectricityInput,
  validateTransportInput,
} from '@/src/utils/validation';
import { generateRecommendations } from '@/src/utils/recommendations';
import { EMISSION_FACTORS, EV_KWH_PER_KM, MILES_TO_KM } from '@/src/data/emissionFactors';
import { AssessmentInput } from '@/src/types/carbon';

const BASELINE_INPUT: AssessmentInput = {
  transport: {
    primaryMode: 'petrol_car',
    dailyDistance: 20,
    unit: 'km',
    travelDaysPerMonth: 22,
    occupancy: 1,
    hasSecondaryMode: false,
    annualFlightKm: 0,
  },
  electricity: {
    monthlyKwh: 300,
    householdSize: 3,
    gridRegion: 'india_cea',
  },
  lifestyle: {
    diet: 'vegetarian',
    foodWaste: 'low',
    shopping: 'moderate',
    waste: 'partial_recycle',
  },
};

describe('Unit conversions and annual projection', () => {
  it('converts miles to km accurately', () => {
    expect(convertToKm(10, 'km')).toBe(10);
    expect(convertToKm(10, 'miles')).toBeCloseTo(10 * MILES_TO_KM, 6);
  });

  it('rejects negative distances in convertToKm', () => {
    expect(() => convertToKm(-5, 'km')).toThrow();
  });

  it('calculates 12-month annual projection', () => {
    expect(calculateAnnualProjection(150)).toBe(1800);
    expect(calculateAnnualProjection(0)).toBe(0);
  });
});

describe('Transportation emissions calculations', () => {
  it('calculates solo petrol car emissions correctly', () => {
    const res = calculateTransportationEmissions(
      BASELINE_INPUT.transport,
      'india_cea'
    );
    // 20 km * 22 days * 0.17 kg/km / 1 = 74.8 kg
    expect(res.status).toBe('calculated');
    expect(res.monthlyKgCo2e).toBeCloseTo(74.8, 4);
    expect(res.annualKgCo2e).toBeCloseTo(74.8 * 12, 4);
  });

  it('divides car emissions by vehicle occupancy', () => {
    const res = calculateTransportationEmissions(
      { ...BASELINE_INPUT.transport, occupancy: 2 },
      'india_cea'
    );
    expect(res.monthlyKgCo2e).toBeCloseTo(37.4, 4);
  });

  it('calculates electric car emissions dynamically from selected grid factor', () => {
    const resIndia = calculateTransportationEmissions(
      { ...BASELINE_INPUT.transport, primaryMode: 'electric_car' },
      'india_cea'
    );
    // 440 km * 0.15 kWh/km * 0.716 kg/kWh = 47.256 kg
    expect(resIndia.monthlyKgCo2e).toBeCloseTo(440 * EV_KWH_PER_KM * 0.716, 4);

    const resSolar = calculateTransportationEmissions(
      { ...BASELINE_INPUT.transport, primaryMode: 'electric_car' },
      'solar_onsite'
    );
    expect(resSolar.monthlyKgCo2e).toBe(0);
  });

  it('returns zero direct emissions for walking and cycling', () => {
    const walkRes = calculateTransportationEmissions(
      { ...BASELINE_INPUT.transport, primaryMode: 'walking' },
      'india_cea'
    );
    const cycleRes = calculateTransportationEmissions(
      { ...BASELINE_INPUT.transport, primaryMode: 'cycling' },
      'india_cea'
    );
    expect(walkRes.monthlyKgCo2e).toBe(0);
    expect(cycleRes.monthlyKgCo2e).toBe(0);
  });

  it('amortizes annual flight distance over 12 months and adds secondary mode', () => {
    const res = calculateTransportationEmissions(
      {
        ...BASELINE_INPUT.transport,
        primaryMode: 'walking',
        hasSecondaryMode: true,
        secondaryMode: 'bus',
        secondaryDailyDistance: 10,
        secondaryTravelDaysPerMonth: 10,
        annualFlightKm: 1200,
      },
      'india_cea'
    );
    // Bus: 100 * 0.0152 = 1.52; Flight: (1200/12) * 0.151 = 15.1
    expect(res.monthlyKgCo2e).toBeCloseTo(16.62, 4);
  });

  it('marks unavailable when factor registry is missing a required factor', () => {
    const res = calculateTransportationEmissions(
      BASELINE_INPUT.transport,
      'india_cea',
      {}
    );
    expect(res.status).toBe('unavailable');
  });
});

describe('Electricity emissions calculations', () => {
  it('computes household total and per-person share using CEA India factor', () => {
    const res = calculateElectricityEmissions(BASELINE_INPUT.electricity);
    // 300 kWh * 0.716 = 214.8 household; / 3 = 71.6 per person
    expect(res.status).toBe('calculated');
    expect(res.householdMonthlyKgCo2e).toBeCloseTo(214.8, 4);
    expect(res.monthlyKgCo2e).toBeCloseTo(71.6, 4);
  });

  it('handles zero kWh cleanly', () => {
    const res = calculateElectricityEmissions({
      monthlyKwh: 0,
      householdSize: 2,
      gridRegion: 'india_cea',
    });
    expect(res.monthlyKgCo2e).toBe(0);
    expect(res.householdMonthlyKgCo2e).toBe(0);
  });
});

describe('Lifestyle emissions calculations', () => {
  it('sums documented lifestyle tier factors and marks output approximate', () => {
    const res = calculateLifestyleEmissions(BASELINE_INPUT.lifestyle);
    const expected =
      EMISSION_FACTORS.lifestyle_diet_vegetarian.value +
      EMISSION_FACTORS.lifestyle_food_waste_low.value +
      EMISSION_FACTORS.lifestyle_shopping_moderate.value +
      EMISSION_FACTORS.lifestyle_waste_partial_recycle.value;
    expect(res.status).toBe('calculated');
    expect(res.isApproximate).toBe(true);
    expect(res.monthlyKgCo2e).toBeCloseTo(expected, 4);
  });
});

describe('Total assessment, simulation, validation, and recommendations', () => {
  it('aggregates categories and identifies highest emission source', () => {
    const full = calculateAssessment(BASELINE_INPUT);
    const expectedTotal =
      full.categories.transportation.monthlyKgCo2e +
      full.categories.electricity.monthlyKgCo2e +
      full.categories.lifestyle.monthlyKgCo2e;

    expect(full.totalMonthlyKgCo2e).toBeCloseTo(expectedTotal, 6);
    expect(full.totalAnnualKgCo2e).toBeCloseTo(expectedTotal * 12, 6);
    expect(full.highestCategory).toBe('lifestyle');
  });

  it('simulates shifts using the exact same calculation engine', () => {
    const baseline = calculateAssessment(BASELINE_INPUT);
    const simInput = buildSimulatedInput(BASELINE_INPUT, {
      shiftShareToPublicTransit: 0.5,
      publicTransitTarget: 'bus',
      electricityMultiplier: 0.8,
    });
    const simulated = calculateAssessment(simInput);

    expect(simulated.categories.transportation.monthlyKgCo2e).toBeLessThan(
      baseline.categories.transportation.monthlyKgCo2e
    );
    expect(simulated.categories.electricity.monthlyKgCo2e).toBeCloseTo(
      baseline.categories.electricity.monthlyKgCo2e * 0.8,
      4
    );
  });

  it('rejects invalid negative inputs and out-of-range travel days', () => {
    const badTransport = validateTransportInput({
      ...BASELINE_INPUT.transport,
      dailyDistance: -10,
      travelDaysPerMonth: 35,
      occupancy: 0,
    });
    expect(badTransport.valid).toBe(false);
    expect(badTransport.errors.dailyDistance).toBeDefined();
    expect(badTransport.errors.travelDaysPerMonth).toBeDefined();
    expect(badTransport.errors.occupancy).toBeDefined();

    const badElec = validateElectricityInput({
      monthlyKwh: -100,
      householdSize: 0,
      gridRegion: 'india_cea',
    });
    expect(badElec.valid).toBe(false);
    expect(badElec.errors.monthlyKwh).toBeDefined();
    expect(badElec.errors.householdSize).toBeDefined();

    const validFull = validateAssessmentInput(BASELINE_INPUT);
    expect(validFull.valid).toBe(true);
  });

  it('generates recommendations prioritized by highest emission category with defensible savings', () => {
    const full = calculateAssessment({
      ...BASELINE_INPUT,
      transport: {
        ...BASELINE_INPUT.transport,
        dailyDistance: 60,
        travelDaysPerMonth: 25,
      },
    });
    expect(full.highestCategory).toBe('transportation');
    const recs = generateRecommendations(full);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs[0].category).toBe('transportation');
    expect(recs[0].estimatedMonthlySavingKg).toBeGreaterThan(0);
  });

  it('handles partial calculation status cleanly when a category is unavailable', () => {
    const t = calculateTransportationEmissions(BASELINE_INPUT.transport, 'india_cea');
    const e = calculateElectricityEmissions(BASELINE_INPUT.electricity, {});
    const l = calculateLifestyleEmissions(BASELINE_INPUT.lifestyle);
    const total = calculateTotalEmissions({
      transportation: t,
      electricity: e,
      lifestyle: l,
    });
    expect(total.status).toBe('partial');
  });
});
