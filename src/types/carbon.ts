export type TransportMode =
  | 'petrol_car'
  | 'diesel_car'
  | 'electric_car'
  | 'motorcycle'
  | 'bus'
  | 'train'
  | 'walking'
  | 'cycling';

export type DistanceUnit = 'km' | 'miles';

export type GridRegionId =
  | 'india_cea'
  | 'global_iea'
  | 'eu_eea'
  | 'us_egrid'
  | 'solar_onsite';

export type DietType =
  | 'vegan'
  | 'vegetarian'
  | 'pescatarian'
  | 'mixed_omnivore'
  | 'high_meat';

export type FoodWasteLevel = 'low' | 'moderate' | 'high';
export type ShoppingFrequency = 'minimal' | 'moderate' | 'frequent';
export type WasteManagement = 'compost_recycle' | 'partial_recycle' | 'landfill';

export type EmissionCategory = 'transportation' | 'electricity' | 'lifestyle';

export interface TransportInput {
  primaryMode: TransportMode;
  dailyDistance: number;
  unit: DistanceUnit;
  travelDaysPerMonth: number;
  occupancy: number;
  hasSecondaryMode: boolean;
  secondaryMode?: TransportMode;
  secondaryDailyDistance?: number;
  secondaryTravelDaysPerMonth?: number;
  secondaryOccupancy?: number;
  annualFlightKm: number;
}

export interface ElectricityInput {
  monthlyKwh: number;
  householdSize: number;
  gridRegion: GridRegionId;
}

export interface LifestyleInput {
  diet: DietType;
  foodWaste: FoodWasteLevel;
  shopping: ShoppingFrequency;
  waste: WasteManagement;
}

export interface AssessmentInput {
  transport: TransportInput;
  electricity: ElectricityInput;
  lifestyle: LifestyleInput;
}

export interface EmissionFactorRecord {
  id: string;
  category: EmissionCategory;
  label: string;
  value: number;
  unit: string;
  gasScope: 'CO2' | 'CO2e';
  boundary: string;
  sourceOrg: string;
  sourceTitle: string;
  sourceUrl: string;
  geography: string;
  referenceYear: number;
  methodologyNotes: string;
  assumptions: string;
}

export interface AppliedFactorSummary {
  factorId: string;
  label: string;
  value: number;
  unit: string;
  gasScope: 'CO2' | 'CO2e';
  sourceOrg: string;
  referenceYear: number;
}

export interface SubBreakdownItem {
  label: string;
  monthlyKgCo2e: number;
  detail: string;
}

export interface CategoryCalculationResult {
  category: EmissionCategory;
  monthlyKgCo2e: number;
  annualKgCo2e: number;
  status: 'calculated' | 'unavailable';
  errorReason?: string;
  isApproximate: boolean;
  gasScopeNote: string;
  appliedFactors: AppliedFactorSummary[];
  assumptions: string[];
  subBreakdown: SubBreakdownItem[];
  householdMonthlyKgCo2e?: number;
}

export interface FullAssessmentResult {
  id: string;
  schemaVersion: number;
  createdAt: string;
  input: AssessmentInput;
  categories: {
    transportation: CategoryCalculationResult;
    electricity: CategoryCalculationResult;
    lifestyle: CategoryCalculationResult;
  };
  totalMonthlyKgCo2e: number;
  totalAnnualKgCo2e: number;
  highestCategory: EmissionCategory;
  highestCategorySharePct: number;
  status: 'calculated' | 'partial' | 'unavailable';
}

export interface RecommendationItem {
  id: string;
  title: string;
  category: EmissionCategory;
  reason: string;
  steps: string[];
  estimatedMonthlySavingKg: number | null;
  estimatedAnnualSavingKg: number | null;
  savingBasis: string | null;
  difficulty: 'Easy' | 'Moderate' | 'Significant';
  timeframe: string;
}

export interface SimulationOverrides {
  primaryMode?: TransportMode;
  primaryDistanceMultiplier?: number; // 0 to 1 (e.g., 0.7 = 30% reduction)
  shiftShareToPublicTransit?: number; // 0 to 1 (portion shifted to bus/metro)
  publicTransitTarget?: 'bus' | 'train';
  electricityMultiplier?: number; // 0.3 to 1
  gridRegion?: GridRegionId;
  diet?: DietType;
  foodWaste?: FoodWasteLevel;
  shopping?: ShoppingFrequency;
  waste?: WasteManagement;
  annualFlightKmMultiplier?: number;
}
