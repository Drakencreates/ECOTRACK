import {
  AssessmentInput,
  EmissionCategory,
  FullAssessmentResult,
  RecommendationItem,
  SimulationOverrides,
} from '@/src/types/carbon';
import { buildSimulatedInput, calculateAssessment } from './calculations';
import { formatKg } from './formatters';

function computeDefensibleSaving(
  baseline: FullAssessmentResult,
  overrides: SimulationOverrides
): { monthlySaving: number; annualSaving: number } {
  const simInput: AssessmentInput = buildSimulatedInput(baseline.input, overrides);
  const simResult = calculateAssessment(simInput);
  const monthlySaving = Math.max(
    0,
    baseline.totalMonthlyKgCo2e - simResult.totalMonthlyKgCo2e
  );
  return {
    monthlySaving,
    annualSaving: monthlySaving * 12,
  };
}

export function generateRecommendations(
  assessment: FullAssessmentResult
): RecommendationItem[] {
  const items: RecommendationItem[] = [];
  const { input, categories } = assessment;

  // Sort categories descending so highest-impact categories come first
  const categoryOrder: EmissionCategory[] = (
    ['transportation', 'electricity', 'lifestyle'] as EmissionCategory[]
  ).sort((a, b) => categories[b].monthlyKgCo2e - categories[a].monthlyKgCo2e);

  // 1. Transportation recommendations grounded in actual user inputs
  if (
    (input.transport.primaryMode === 'petrol_car' ||
      input.transport.primaryMode === 'diesel_car') &&
    input.transport.dailyDistance > 0 &&
    input.transport.travelDaysPerMonth > 0
  ) {
    const busShift = computeDefensibleSaving(assessment, {
      shiftShareToPublicTransit: 0.4,
      publicTransitTarget: 'bus',
    });
    items.push({
      id: 'rec_shift_car_to_transit',
      title: 'Shift 40% of car commute days to public bus or metro rail',
      category: 'transportation',
      reason: `Your primary ${input.transport.primaryMode.replace('_', ' ')} accounts for ${formatKg(categories.transportation.monthlyKgCo2e)} kg CO2e/month at occupancy ${input.transport.occupancy}.`,
      steps: [
        'Identify 2 fixed weekdays per week to commute via city bus or metro rail.',
        'Combine errands into a single trip on driving days to cut cold-start mileage.',
        'Use carpooling on days when public transit is unavailable.',
      ],
      estimatedMonthlySavingKg: busShift.monthlySaving,
      estimatedAnnualSavingKg: busShift.annualSaving,
      savingBasis:
        'Calculated directly using India GHG Program bus factor (0.0152 kg CO2/pkm) vs your car factor.',
      difficulty: 'Moderate',
      timeframe: 'Within 2 weeks',
    });

    if (input.transport.occupancy === 1) {
      const carpoolInput: AssessmentInput = {
        ...input,
        transport: { ...input.transport, occupancy: 2 },
      };
      const carpoolResult = calculateAssessment(carpoolInput);
      const carpoolSaving = Math.max(
        0,
        assessment.totalMonthlyKgCo2e - carpoolResult.totalMonthlyKgCo2e
      );
      items.push({
        id: 'rec_carpool_occupancy',
        title: 'Share daily car journeys with one co-passenger',
        category: 'transportation',
        reason:
          'Solo driving assigns 100% of vehicle tailpipe emissions to one person.',
        steps: [
          'Coordinate with one colleague or neighbour along the same route.',
          'Alternate driving days to halve fuel cost and per-person emissions.',
        ],
        estimatedMonthlySavingKg: carpoolSaving,
        estimatedAnnualSavingKg: carpoolSaving * 12,
        savingBasis:
          'Recalculated at occupancy = 2 using the exact vehicle-km factor.',
        difficulty: 'Easy',
        timeframe: 'Immediate',
      });
    }
  } else if (
    input.transport.primaryMode === 'motorcycle' &&
    input.transport.dailyDistance >= 10 &&
    input.transport.travelDaysPerMonth > 0
  ) {
    const railShift = computeDefensibleSaving(assessment, {
      shiftShareToPublicTransit: 0.5,
      publicTransitTarget: 'train',
    });
    items.push({
      id: 'rec_motorcycle_rail',
      title: 'Replace half of long two-wheeler commutes with metro or rail',
      category: 'transportation',
      reason: `Two-wheeler travel generates ${formatKg(categories.transportation.monthlyKgCo2e)} kg CO2e/month across ${input.transport.travelDaysPerMonth} travel days.`,
      steps: [
        'Use metro/rail for trunk corridor distance and cycle or walk for last-mile links.',
        'Maintain proper tyre pressure to preserve fleet fuel efficiency.',
      ],
      estimatedMonthlySavingKg: railShift.monthlySaving,
      estimatedAnnualSavingKg: railShift.annualSaving,
      savingBasis:
        'Calculated via India GHG Program rail factor (0.0095 kg CO2/pkm) vs two-wheeler factor (0.038 kg CO2/km).',
      difficulty: 'Moderate',
      timeframe: '1–4 weeks',
    });
  }

  if (input.transport.annualFlightKm > 1500) {
    const flightCut = computeDefensibleSaving(assessment, {
      annualFlightKmMultiplier: 0.5,
    });
    items.push({
      id: 'rec_reduce_short_flights',
      title: 'Replace regional flights with rail or virtual meetings where feasible',
      category: 'transportation',
      reason: `Annual air travel (${formatKg(input.transport.annualFlightKm, 0)} km/year) adds ${formatKg((input.transport.annualFlightKm / 12) * 0.151)} kg CO2e/month amortized.`,
      steps: [
        'Substitute intercity trips under 600 km with overnight or express trains.',
        'Consolidate multi-city work travel into fewer round-trips.',
      ],
      estimatedMonthlySavingKg: flightCut.monthlySaving,
      estimatedAnnualSavingKg: flightCut.annualSaving,
      savingBasis:
        'Recalculated with a 50% reduction in annual flight distance using UK DESNZ aviation factor.',
      difficulty: 'Significant',
      timeframe: 'Next 6–12 months',
    });
  }

  // 2. Electricity recommendations
  if (input.electricity.monthlyKwh > 0 && input.electricity.gridRegion !== 'solar_onsite') {
    const kwhCut = computeDefensibleSaving(assessment, {
      electricityMultiplier: 0.85,
    });
    items.push({
      id: 'rec_reduce_electricity_15',
      title: 'Cut household electricity demand by 15% via cooling & standby discipline',
      category: 'electricity',
      reason: `Your household uses ${formatKg(input.electricity.monthlyKwh, 0)} kWh/month, producing ${formatKg(categories.electricity.monthlyKgCo2e)} kg CO2/month per person.`,
      steps: [
        'Set air conditioners to 24°C–26°C paired with ceiling fans (cuts compressor duty cycle).',
        'Clean AC filters monthly and switch off idle geysers, set-top boxes, and desktop PCs.',
        'Shift heavy washing/ironing loads and verify BEE 5-star ratings when replacing appliances.',
      ],
      estimatedMonthlySavingKg: kwhCut.monthlySaving,
      estimatedAnnualSavingKg: kwhCut.annualSaving,
      savingBasis:
        'Calculated directly from a 15% kWh reduction using your selected electricity grid factor.',
      difficulty: 'Easy',
      timeframe: 'Next billing cycle',
    });

    if (input.electricity.monthlyKwh >= 180) {
      const solarShift = computeDefensibleSaving(assessment, {
        gridRegion: 'solar_onsite',
      });
      items.push({
        id: 'rec_rooftop_solar',
        title: 'Evaluate rooftop solar or green-tariff electricity procurement',
        category: 'electricity',
        reason: `High grid intensity (${categories.electricity.appliedFactors[0]?.value ?? 0} kg/kWh) makes electricity a high-leverage reduction area.`,
        steps: [
          'Check net-metering eligibility with your state electricity distribution utility (DISCOM).',
          'Size a 1–3 kW rooftop PV array to offset daytime cooling and appliance loads.',
        ],
        estimatedMonthlySavingKg: solarShift.monthlySaving,
        estimatedAnnualSavingKg: solarShift.annualSaving,
        savingBasis:
          'Calculated by comparing operational rooftop solar (0 kg/kWh) against your current grid factor.',
        difficulty: 'Significant',
        timeframe: '3–12 months',
      });
    }
  }

  // 3. Lifestyle recommendations
  if (input.lifestyle.diet === 'high_meat' || input.lifestyle.diet === 'mixed_omnivore') {
    const nextDiet =
      input.lifestyle.diet === 'high_meat' ? 'mixed_omnivore' : 'pescatarian';
    const dietShift = computeDefensibleSaving(assessment, { diet: nextDiet });
    items.push({
      id: 'rec_diet_shift',
      title:
        input.lifestyle.diet === 'high_meat'
          ? 'Shift toward moderate meat portions with 3+ plant-forward days weekly'
          : 'Adopt more plant-forward and legume-based meals during the week',
      category: 'lifestyle',
      reason: `Dietary footprint is an estimated ${formatKg(categories.lifestyle.subBreakdown[0]?.monthlyKgCo2e ?? 0)} kg CO2e/month under the ${input.lifestyle.diet.replace('_', ' ')} tier.`,
      steps: [
        'Swap red-meat meals for lentils, chickpeas, tofu, or seasonal local produce several days a week.',
        'Plan weekly proteins ahead to avoid default meat-heavy takeout.',
      ],
      estimatedMonthlySavingKg: dietShift.monthlySaving,
      estimatedAnnualSavingKg: dietShift.annualSaving,
      savingBasis:
        'Difference between published Scarborough et al. dietary cohort benchmarks.',
      difficulty: 'Moderate',
      timeframe: '2–6 weeks',
    });
  }

  if (input.lifestyle.foodWaste !== 'low') {
    const wasteCut = computeDefensibleSaving(assessment, { foodWaste: 'low' });
    items.push({
      id: 'rec_food_waste',
      title: 'Eliminate avoidable kitchen spoilage and single-use delivery packaging',
      category: 'lifestyle',
      reason: `Current food waste habits add an estimated ${formatKg(categories.lifestyle.subBreakdown[1]?.monthlyKgCo2e ?? 0)} kg CO2e/month.`,
      steps: [
        'Shop with a 5-day meal list and store perishables using first-in-first-out shelves.',
        'Batch-cook staples and freeze surplus portions instead of discarding leftovers.',
      ],
      estimatedMonthlySavingKg: wasteCut.monthlySaving,
      estimatedAnnualSavingKg: wasteCut.annualSaving,
      savingBasis:
        'Recalculated moving from current food-waste tier to low-waste baseline (<5% spoilage).',
      difficulty: 'Easy',
      timeframe: 'Immediate',
    });
  }

  if (input.lifestyle.shopping !== 'minimal') {
    const shoppingCut = computeDefensibleSaving(assessment, {
      shopping: 'minimal',
    });
    items.push({
      id: 'rec_mindful_shopping',
      title: 'Extend clothing and electronics replacement cycles',
      category: 'lifestyle',
      reason: `Discretionary shopping adds an estimated ${formatKg(categories.lifestyle.subBreakdown[2]?.monthlyKgCo2e ?? 0)} kg CO2e/month in embodied manufacturing emissions.`,
      steps: [
        'Apply a 72-hour waiting rule for non-essential apparel and gadget purchases.',
        'Repair electronics, buy refurbished hardware, or use second-hand marketplaces.',
      ],
      estimatedMonthlySavingKg: shoppingCut.monthlySaving,
      estimatedAnnualSavingKg: shoppingCut.annualSaving,
      savingBasis:
        'Difference between your current consumption tier and the minimal/need-only tier.',
      difficulty: 'Easy',
      timeframe: 'Ongoing',
    });
  }

  if (input.lifestyle.waste !== 'compost_recycle') {
    const mswCut = computeDefensibleSaving(assessment, {
      waste: 'compost_recycle',
    });
    items.push({
      id: 'rec_compost_recycle',
      title: 'Segregate wet kitchen organics for composting and dry recyclables',
      category: 'lifestyle',
      reason:
        'Diverting wet organic waste from uncaptured landfills prevents anaerobic methane emissions.',
      steps: [
        'Maintain two bins at home: wet organic waste and clean dry recyclables.',
        'Use a balcony bin/khamba composter or municipal wet-waste collection.',
      ],
      estimatedMonthlySavingKg: mswCut.monthlySaving,
      estimatedAnnualSavingKg: mswCut.annualSaving,
      savingBasis:
        'Recalculated using EPA WARM / DESNZ residual waste diversion factors.',
      difficulty: 'Easy',
      timeframe: '1–2 weeks',
    });
  }

  // Fallback qualitative recommendation if user already has ultra-low footprint across all categories
  if (items.length === 0) {
    items.push({
      id: 'rec_maintain_low_baseline',
      title: 'Maintain your low-emission baseline and track seasonal electricity shifts',
      category: assessment.highestCategory,
      reason:
        'Your current inputs already reflect low-emission choices across transport, grid usage, and lifestyle.',
      steps: [
        'Log monthly electricity bills across summer and winter to spot cooling/heating spikes.',
        'Review annual travel plans before booking short-haul flights.',
      ],
      estimatedMonthlySavingKg: null,
      estimatedAnnualSavingKg: null,
      savingBasis: null,
      difficulty: 'Easy',
      timeframe: 'Monthly check-in',
    });
  }

  // Prioritize recommendations matching user's highest-emission categories, then by potential impact
  return items.sort((a, b) => {
    const rankA = categoryOrder.indexOf(a.category);
    const rankB = categoryOrder.indexOf(b.category);
    if (rankA !== rankB) return rankA - rankB;
    return (b.estimatedMonthlySavingKg ?? 0) - (a.estimatedMonthlySavingKg ?? 0);
  });
}
