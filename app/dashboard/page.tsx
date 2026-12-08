'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  SlidersHorizontal,
  TrendingDown,
  AlertTriangle,
} from 'lucide-react';
import { WorkspaceShell } from '@/src/components/ui/WorkspaceShell';
import { Card, CardHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';
import { EmptyAssessmentState } from '@/src/components/workspace/EmptyAssessmentState';
import {
  CategoryBarChart,
  CategoryDonutChart,
  HistoricalTrendChart,
} from '@/src/components/charts/CarbonCharts';
import { useEcoTrackStore } from '@/src/hooks/useEcoTrackStore';
import { generateRecommendations } from '@/src/utils/recommendations';
import {
  formatCategoryLabel,
  formatKg,
  formatPercent,
  formatShortDate,
  formatTonnes,
} from '@/src/utils/formatters';

export default function DashboardPage() {
  const { isLoaded, storageWarning, assessments, latestAssessment } =
    useEcoTrackStore();

  const recommendations = useMemo(() => {
    if (!latestAssessment) return [];
    return generateRecommendations(latestAssessment).slice(0, 3);
  }, [latestAssessment]);

  return (
    <WorkspaceShell
      title="Personal Carbon Dashboard"
      description="Overview of your active carbon footprint assessment, category shares, and priority reduction opportunities."
      actions={
        latestAssessment ? (
          <>
            <LinkButton href="/simulator" variant="outline" size="sm">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Open Simulator</span>
            </LinkButton>
            <LinkButton href="/assessment" variant="primary" size="sm">
              <span>New Assessment</span>
            </LinkButton>
          </>
        ) : undefined
      }
    >
      {storageWarning ? (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-[#F3C6C3] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{storageWarning}</span>
        </div>
      ) : null}

      {!isLoaded ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-[#DCE2D8] bg-white"
            />
          ))}
        </div>
      ) : !latestAssessment ? (
        <EmptyAssessmentState />
      ) : (
        <div className="space-y-6">
          {/* Primary Metric Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card tone="forest" padding="md">
              <div className="text-xs font-medium text-[#DDF3E5]">
                Total Monthly Footprint
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold tabular-nums">
                  {formatKg(latestAssessment.totalMonthlyKgCo2e)}
                </span>
                <span className="text-xs text-[#DDF3E5]">kg CO2e/mo</span>
              </div>
              <div className="mt-2 text-xs text-[#DDF3E5]/85">
                Assessed {formatShortDate(latestAssessment.createdAt)}
              </div>
            </Card>

            <Card padding="md">
              <div className="text-xs font-medium text-[#5A665C]">
                Annual Projection (Estimate)
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-[#123B2A] tabular-nums">
                  {formatTonnes(latestAssessment.totalAnnualKgCo2e)}
                </span>
                <span className="text-xs text-[#5A665C]">tonnes CO2e/yr</span>
              </div>
              <div className="mt-2 text-xs text-[#5A665C] tabular-nums">
                {formatKg(latestAssessment.totalAnnualKgCo2e, 0)} kg CO2e/yr (12× monthly)
              </div>
            </Card>

            <Card padding="md">
              <div className="text-xs font-medium text-[#5A665C]">
                Highest Emission Source
              </div>
              <div className="mt-2 font-display text-xl font-bold text-[#123B2A]">
                {formatCategoryLabel(latestAssessment.highestCategory)}
              </div>
              <div className="mt-2 text-xs text-[#1F7A4D] font-medium tabular-nums">
                {formatPercent(latestAssessment.highestCategorySharePct)} of total footprint
              </div>
            </Card>

            <Card tone="mint" padding="md">
              <div className="text-xs font-medium text-[#123B2A]">
                Top Actionable Saving
              </div>
              {recommendations[0]?.estimatedMonthlySavingKg ? (
                <>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-display text-2xl font-bold text-[#123B2A] tabular-nums">
                      -{formatKg(recommendations[0].estimatedMonthlySavingKg)}
                    </span>
                    <span className="text-xs text-[#123B2A]">kg CO2e/mo</span>
                  </div>
                  <div className="mt-2 text-xs text-[#123B2A]/85 truncate">
                    {recommendations[0].title}
                  </div>
                </>
              ) : (
                <div className="mt-2 text-sm font-medium text-[#123B2A]">
                  Low-emission profile maintained
                </div>
              )}
            </Card>
          </div>

          {/* Category Breakdown Row */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {(
              [
                {
                  key: 'transportation',
                  label: 'Transportation',
                  note: 'Direct & grid EV travel + flights',
                },
                {
                  key: 'electricity',
                  label: 'Household Electricity',
                  note: `Per-person share (${latestAssessment.input.electricity.householdSize} member household)`,
                },
                {
                  key: 'lifestyle',
                  label: 'Daily Lifestyle',
                  note: 'Approximate consumption estimate',
                },
              ] as const
            ).map((cat) => {
              const res = latestAssessment.categories[cat.key];
              const pct =
                latestAssessment.totalMonthlyKgCo2e > 0
                  ? (res.monthlyKgCo2e / latestAssessment.totalMonthlyKgCo2e) * 100
                  : 0;
              return (
                <Card key={cat.key} padding="md">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#123B2A]">
                      {cat.label}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-[#1F7A4D] font-medium">
                      {formatPercent(pct)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-display text-2xl font-bold text-[#123B2A] tabular-nums">
                      {formatKg(res.monthlyKgCo2e)}
                    </span>
                    <span className="text-xs text-[#5A665C]">kg CO2e/mo</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5A665C]">{cat.note}</p>
                </Card>
              );
            })}
          </div>

          {/* Visualizations */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card padding="md">
              <CardHeader
                title="Category Contribution"
                subtitle="Share of monthly emissions across your three activity categories."
              />
              <div className="mt-4">
                <CategoryDonutChart assessment={latestAssessment} />
              </div>
            </Card>

            <Card padding="md">
              <CardHeader
                title="Category Comparison"
                subtitle="Monthly kg CO2e output per category from current assessment."
              />
              <div className="mt-4">
                <CategoryBarChart assessment={latestAssessment} />
              </div>
            </Card>
          </div>

          {/* Historical Chart (only when actual historical assessments >= 2 exist) */}
          {assessments.length >= 2 ? (
            <Card padding="md">
              <CardHeader
                title="Historical Emissions Trend"
                subtitle={`Calculated across ${assessments.length} saved assessments in your browser history.`}
                action={
                  <Link
                    href="/history"
                    className="text-xs font-semibold text-[#1F7A4D] hover:underline"
                  >
                    Manage History
                  </Link>
                }
              />
              <div className="mt-4">
                <HistoricalTrendChart assessments={assessments} />
              </div>
            </Card>
          ) : null}

          {/* Priority Recommendations */}
          <Card padding="md">
            <CardHeader
              title="Priority Reduction Opportunities"
              subtitle="Calculated directly from your highest-impact categories."
              action={
                <Link
                  href="/recommendations"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1F7A4D] hover:underline"
                >
                  <span>View all recommendations</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            <div className="mt-5 divide-y divide-[#DCE2D8]">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[#5A665C]">
                      {formatCategoryLabel(rec.category)} · {rec.difficulty} · {rec.timeframe}
                    </div>
                    <h3 className="mt-0.5 text-sm font-semibold text-[#123B2A]">
                      {rec.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#5A665C]">{rec.reason}</p>
                  </div>
                  {rec.estimatedMonthlySavingKg !== null ? (
                    <div className="flex items-center gap-2 shrink-0 text-right">
                      <TrendingDown className="h-4 w-4 text-[#1F7A4D]" aria-hidden="true" />
                      <div>
                        <div className="text-sm font-bold text-[#1F7A4D] tabular-nums">
                          -{formatKg(rec.estimatedMonthlySavingKg)} kg/mo
                        </div>
                        <div className="text-[11px] text-[#5A665C] tabular-nums">
                          -{formatKg(rec.estimatedAnnualSavingKg ?? 0, 0)} kg/yr est.
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </WorkspaceShell>
  );
}
