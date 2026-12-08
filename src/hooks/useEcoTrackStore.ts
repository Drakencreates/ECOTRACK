'use client';

import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { AssessmentInput, FullAssessmentResult } from '@/src/types/carbon';
import {
  clearDraftInput,
  clearPersistedState,
  EcoTrackPersistedState,
  hydrateAssessmentEntry,
  loadPersistedState,
  savePersistedState,
  SavedAssessmentEntry,
} from '@/src/utils/storage';

const INITIAL_EMPTY_STATE: EcoTrackPersistedState = {
  schemaVersion: 1,
  latestAssessmentId: null,
  history: [],
  savedRecommendationIds: [],
};

interface StoreSnapshot {
  isLoaded: boolean;
  persisted: EcoTrackPersistedState;
  storageWarning: string | null;
}

const SERVER_SNAPSHOT: StoreSnapshot = {
  isLoaded: false,
  persisted: INITIAL_EMPTY_STATE,
  storageWarning: null,
};

let cachedClientSnapshot: StoreSnapshot | null = null;
const listeners = new Set<() => void>();

function readClientSnapshot(): StoreSnapshot {
  const { state, recoveredFromCorruption } = loadPersistedState();
  if (recoveredFromCorruption) {
    savePersistedState(state);
  }
  return {
    isLoaded: true,
    persisted: state,
    storageWarning: recoveredFromCorruption
      ? 'Saved browser data could not be parsed cleanly and was safely reset.'
      : null,
  };
}

function getClientSnapshot(): StoreSnapshot {
  if (!cachedClientSnapshot) {
    cachedClientSnapshot = readClientSnapshot();
  }
  return cachedClientSnapshot;
}

function getServerSnapshot(): StoreSnapshot {
  return SERVER_SNAPSHOT;
}

function emitStoreChange(nextPersisted: EcoTrackPersistedState, warning: string | null = null) {
  cachedClientSnapshot = {
    isLoaded: true,
    persisted: nextPersisted,
    storageWarning: warning,
  };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (e: StorageEvent) => {
    if (!e.key || e.key === 'ecotrack_data_v1') {
      cachedClientSnapshot = readClientSnapshot();
      listener();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

export function useEcoTrackStore() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const { isLoaded, persisted, storageWarning } = snapshot;

  const assessments = useMemo<FullAssessmentResult[]>(() => {
    return persisted.history
      .map((entry) => hydrateAssessmentEntry(entry))
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [persisted.history]);

  const latestAssessment = useMemo<FullAssessmentResult | null>(() => {
    if (assessments.length === 0) return null;
    if (persisted.latestAssessmentId) {
      const found = assessments.find(
        (a) => a.id === persisted.latestAssessmentId
      );
      if (found) return found;
    }
    return assessments[0];
  }, [assessments, persisted.latestAssessmentId]);

  const submitAssessment = useCallback((input: AssessmentInput) => {
    const current = getClientSnapshot().persisted;
    const newEntry: SavedAssessmentEntry = {
      id: `eco_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      input,
    };

    const next: EcoTrackPersistedState = {
      ...current,
      latestAssessmentId: newEntry.id,
      history: [newEntry, ...current.history],
    };
    const ok = savePersistedState(next);
    clearDraftInput();
    emitStoreChange(
      next,
      ok
        ? null
        : 'Unable to persist assessment to LocalStorage (storage may be restricted).'
    );

    return hydrateAssessmentEntry(newEntry);
  }, []);

  const selectAssessmentAsActive = useCallback((id: string) => {
    const current = getClientSnapshot().persisted;
    const next: EcoTrackPersistedState = {
      ...current,
      latestAssessmentId: id,
    };
    savePersistedState(next);
    emitStoreChange(next);
  }, []);

  const deleteAssessment = useCallback((id: string) => {
    const current = getClientSnapshot().persisted;
    const nextHistory = current.history.filter((entry) => entry.id !== id);
    const nextLatest =
      current.latestAssessmentId === id
        ? nextHistory[0]?.id ?? null
        : current.latestAssessmentId;
    const next: EcoTrackPersistedState = {
      ...current,
      latestAssessmentId: nextLatest,
      history: nextHistory,
    };
    savePersistedState(next);
    emitStoreChange(next);
  }, []);

  const toggleSavedRecommendation = useCallback((recId: string) => {
    const current = getClientSnapshot().persisted;
    const exists = current.savedRecommendationIds.includes(recId);
    const nextSaved = exists
      ? current.savedRecommendationIds.filter((id) => id !== recId)
      : [...current.savedRecommendationIds, recId];
    const next: EcoTrackPersistedState = {
      ...current,
      savedRecommendationIds: nextSaved,
    };
    savePersistedState(next);
    emitStoreChange(next);
  }, []);

  const clearAllData = useCallback(() => {
    clearPersistedState();
    emitStoreChange(INITIAL_EMPTY_STATE, null);
  }, []);

  return {
    isLoaded,
    storageWarning,
    assessments,
    latestAssessment,
    savedRecommendationIds: persisted.savedRecommendationIds,
    submitAssessment,
    selectAssessmentAsActive,
    deleteAssessment,
    toggleSavedRecommendation,
    clearAllData,
  };
}
