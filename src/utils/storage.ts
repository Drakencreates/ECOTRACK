import { AssessmentInput, FullAssessmentResult } from '@/src/types/carbon';
import { calculateAssessment } from './calculations';
import { validateAssessmentInput } from './validation';

export const STORAGE_KEY = 'ecotrack_data_v1';
export const DRAFT_STORAGE_KEY = 'ecotrack_draft_v1';
export const STORAGE_SCHEMA_VERSION = 1;

export interface SavedAssessmentEntry {
  id: string;
  createdAt: string;
  input: AssessmentInput;
}

export interface EcoTrackPersistedState {
  schemaVersion: number;
  latestAssessmentId: string | null;
  history: SavedAssessmentEntry[];
  savedRecommendationIds: string[];
}

export const DEFAULT_ASSESSMENT_INPUT: AssessmentInput = {
  transport: {
    primaryMode: 'petrol_car',
    dailyDistance: 16,
    unit: 'km',
    travelDaysPerMonth: 22,
    occupancy: 1,
    hasSecondaryMode: false,
    secondaryMode: 'bus',
    secondaryDailyDistance: 0,
    secondaryTravelDaysPerMonth: 0,
    secondaryOccupancy: 1,
    annualFlightKm: 0,
  },
  electricity: {
    monthlyKwh: 220,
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

function createEmptyState(): EcoTrackPersistedState {
  return {
    schemaVersion: STORAGE_SCHEMA_VERSION,
    latestAssessmentId: null,
    history: [],
    savedRecommendationIds: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadPersistedState(): {
  state: EcoTrackPersistedState;
  recoveredFromCorruption: boolean;
} {
  if (typeof window === 'undefined') {
    return { state: createEmptyState(), recoveredFromCorruption: false };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: createEmptyState(), recoveredFromCorruption: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      !isRecord(parsed) ||
      parsed.schemaVersion !== STORAGE_SCHEMA_VERSION ||
      !Array.isArray(parsed.history)
    ) {
      return { state: createEmptyState(), recoveredFromCorruption: true };
    }

    const validHistory: SavedAssessmentEntry[] = [];
    for (const entry of parsed.history) {
      if (
        isRecord(entry) &&
        typeof entry.id === 'string' &&
        typeof entry.createdAt === 'string' &&
        isRecord(entry.input)
      ) {
        const candidateInput = entry.input as unknown as AssessmentInput;
        if (
          candidateInput.transport &&
          candidateInput.electricity &&
          candidateInput.lifestyle &&
          validateAssessmentInput(candidateInput).valid
        ) {
          validHistory.push({
            id: entry.id,
            createdAt: entry.createdAt,
            input: candidateInput,
          });
        }
      }
    }

    const latestId =
      typeof parsed.latestAssessmentId === 'string' &&
      validHistory.some((h) => h.id === parsed.latestAssessmentId)
        ? parsed.latestAssessmentId
        : validHistory[0]?.id ?? null;

    const savedRecs = Array.isArray(parsed.savedRecommendationIds)
      ? parsed.savedRecommendationIds.filter((id): id is string => typeof id === 'string')
      : [];

    return {
      state: {
        schemaVersion: STORAGE_SCHEMA_VERSION,
        latestAssessmentId: latestId,
        history: validHistory,
        savedRecommendationIds: savedRecs,
      },
      recoveredFromCorruption: false,
    };
  } catch {
    return { state: createEmptyState(), recoveredFromCorruption: true };
  }
}

export function savePersistedState(state: EcoTrackPersistedState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadDraftInput(): AssessmentInput | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const candidate = parsed as unknown as AssessmentInput;
    if (!candidate.transport || !candidate.electricity || !candidate.lifestyle) {
      return null;
    }
    return candidate;
  } catch {
    return null;
  }
}

export function saveDraftInput(input: AssessmentInput): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(input));
  } catch {
    // Ignore quota errors on draft autosave
  }
}

export function clearDraftInput(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function hydrateAssessmentEntry(
  entry: SavedAssessmentEntry
): FullAssessmentResult {
  return calculateAssessment(entry.input, {
    id: entry.id,
    createdAt: entry.createdAt,
  });
}
