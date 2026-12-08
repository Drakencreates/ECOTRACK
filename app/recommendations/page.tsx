'use client';

import React, { useMemo, useState } from 'react';
import { Bookmark, Check, TrendingDown } from 'lucide-react';
import { WorkspaceShell } from '@/src/components/ui/WorkspaceShell';
import { Card } from '@/src/components/ui/Card';
import { EmptyAssessmentState } from '@/src/components/workspace/EmptyAssessmentState';
import { useEcoTrackStore } from '@/src/hooks/useEcoTrackStore';
import { generateRecommendations } from '@/src/utils/recommendations';
import { EmissionCategory } from '@/src/types/carbon';
import { formatCategoryLabel, formatKg } from '@/src/utils/formatters';
import { cn } from '@/lib/utils';

type FilterTab = 'all' | EmissionCategory | 'saved';

export default function RecommendationsPage() {
  const {
    isLoaded,
    latestAssessment,
    savedRecommendationIds,
    toggleSavedRecommendation,
  } = useEcoTrackStore();

  const [filter, setFilter] = useState<FilterTab>('all');

  const allRecommendations = useMemo(() => {
    if (!latestAssessment) return [];
    return generateRecommendations(latestAssessment);
  }, [latestAssessment]);

  const filtered = useMemo(() => {
    if (filter === 'all') return allRecommendations;
    if (filter === 'saved') {
      return allRecommendations.filter((r) =>
        savedRecommendationIds.includes(r.id)
      );
    }
    return allRecommendations.filter((r) => r.category === filter);
  }, [allRecommendations, filter, savedRecommendationIds]);

  return (
    <WorkspaceShell
      title="Personalized Recommendations"
      description="Prioritized actions derived from your highest-emission categories, with calculation-backed reduction estimates."
    >
      {!isLoaded ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#DCE2D8] bg-white" />
      ) : !latestAssessment ? (
        <EmptyAssessmentState
          title="No recommendations generated yet"
          description="Complete your carbon assessment so EcoTrack can identify your largest emission drivers and compute defensible savings."
        />
      ) : (
        <div className="space-y-6">
          {/* Interactive Category Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#DCE2D8] bg-white p-1">
              {(
                [
                  { id: 'all', label: 'All Actions' },
                  { id: 'transportation', label: 'Transportation' },
                  { id: 'electricity', label: 'Electricity' },
                  { id: 'lifestyle', label: 'Lifestyle' },
                  {
                    id: 'saved',
                    label: `Saved (${savedRecommendationIds.length})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                    filter === tab.id
                      ? 'bg-[#123B2A] text-white'
                      : 'text-[#5A665C] hover:text-[#123B2A] hover:bg-[#F7F8F3]'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-[#5A665C]">
              Prioritized for highest source:{' '}
              <strong className="text-[#123B2A]">
                {formatCategoryLabel(latestAssessment.highestCategory)}
              </strong>
            </div>
          </div>

          {filtered.length === 0 ? (
            <Card padding="lg" className="text-center">
              <p className="text-sm text-[#5A665C]">
                No recommendations match this filter yet.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              {filtered.map((rec) => {
                const isSaved = savedRecommendationIds.includes(rec.id);
                return (
                  <Card key={rec.id} padding="md">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="text-xs text-[#5A665C]">
                          {formatCategoryLabel(rec.category)} · Difficulty: {rec.difficulty} · Timeframe: {rec.timeframe}
                        </div>
                        <h2 className="mt-1 font-display text-lg font-bold text-[#123B2A]">
                          {rec.title}
                        </h2>
                        <p className="mt-2 text-sm text-[#202820] leading-relaxed">
                          {rec.reason}
                        </p>
                      </div>

                      <div className="flex items-start gap-3 shrink-0">
                        {rec.estimatedMonthlySavingKg !== null ? (
                          <div className="rounded-lg bg-[#DDF3E5]/65 px-3.5 py-2 text-right">
                            <div className="flex items-center justify-end gap-1 text-sm font-bold text-[#123B2A] tabular-nums">
                              <TrendingDown className="h-4 w-4 text-[#1F7A4D]" aria-hidden="true" />
                              <span>-{formatKg(rec.estimatedMonthlySavingKg)} kg/mo</span>
                            </div>
                            <div className="text-[11px] text-[#123B2A]/85 tabular-nums">
                              -{formatKg(rec.estimatedAnnualSavingKg ?? 0, 0)} kg/yr est.
                            </div>
                          </div>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => toggleSavedRecommendation(rec.id)}
                          aria-pressed={isSaved}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                            isSaved
                              ? 'border-[#1F7A4D] bg-[#1F7A4D] text-white'
                              : 'border-[#DCE2D8] bg-white text-[#123B2A] hover:bg-[#F7F8F3]'
                          )}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Saved</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Save Action</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-[#DCE2D8] pt-4">
                      <div className="text-xs font-semibold text-[#123B2A]">
                        Implementation steps
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#5A665C]">
                        {rec.steps.map((stepText, idx) => (
                          <li key={idx}>{stepText}</li>
                        ))}
                      </ul>
                      {rec.savingBasis ? (
                        <p className="mt-3 text-xs text-[#5A665C]">
                          Calculation basis: {rec.savingBasis}
                        </p>
                      ) : null}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}
    </WorkspaceShell>
  );
}
