import { describe, it, expect, beforeEach } from 'vitest';
import {
  clearPersistedState,
  DEFAULT_ASSESSMENT_INPUT,
  hydrateAssessmentEntry,
  loadPersistedState,
  savePersistedState,
  STORAGE_KEY,
  STORAGE_SCHEMA_VERSION,
} from '@/src/utils/storage';

// Minimal mock of window.localStorage for Node test environment
function createMockWindow() {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
  (globalThis as unknown as { window: { localStorage: typeof mockLocalStorage } }).window = {
    localStorage: mockLocalStorage,
  };
}

describe('LocalStorage persistence and corruption recovery', () => {
  beforeEach(() => {
    createMockWindow();
  });

  it('returns empty state when no data exists', () => {
    const { state, recoveredFromCorruption } = loadPersistedState();
    expect(recoveredFromCorruption).toBe(false);
    expect(state.history).toHaveLength(0);
    expect(state.latestAssessmentId).toBeNull();
  });

  it('persists and re-hydrates assessments deterministically', () => {
    const entry = {
      id: 'test_1',
      createdAt: '2026-12-08T00:00:00.000Z',
      input: DEFAULT_ASSESSMENT_INPUT,
    };

    const saved = savePersistedState({
      schemaVersion: STORAGE_SCHEMA_VERSION,
      latestAssessmentId: 'test_1',
      history: [entry],
      savedRecommendationIds: ['rec_carpool_occupancy'],
    });

    expect(saved).toBe(true);

    const { state, recoveredFromCorruption } = loadPersistedState();
    expect(recoveredFromCorruption).toBe(false);
    expect(state.history).toHaveLength(1);
    expect(state.savedRecommendationIds).toEqual(['rec_carpool_occupancy']);

    const hydrated = hydrateAssessmentEntry(state.history[0]);
    expect(hydrated.totalMonthlyKgCo2e).toBeGreaterThan(0);
  });

  it('recovers safely from corrupted JSON in localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{corrupted_json');
    const { state, recoveredFromCorruption } = loadPersistedState();
    expect(recoveredFromCorruption).toBe(true);
    expect(state.history).toHaveLength(0);
  });

  it('clears persisted data cleanly', () => {
    savePersistedState({
      schemaVersion: STORAGE_SCHEMA_VERSION,
      latestAssessmentId: 'test_1',
      history: [
        {
          id: 'test_1',
          createdAt: '2026-12-08T00:00:00.000Z',
          input: DEFAULT_ASSESSMENT_INPUT,
        },
      ],
      savedRecommendationIds: [],
    });

    clearPersistedState();
    const { state } = loadPersistedState();
    expect(state.history).toHaveLength(0);
  });
});
