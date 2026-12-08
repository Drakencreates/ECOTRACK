'use client';

import React from 'react';
import Link from 'next/link';
import { SlidersHorizontal, Lightbulb, Pencil, ExternalLink } from 'lucide-react';
import { WorkspaceShell } from '@/src/components/ui/WorkspaceShell';
import { Card, CardHeader } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';
import { EmptyAssessmentState } from '@/src/components/workspace/EmptyAssessmentState';
import {
  CategoryBarChart,
  CategoryDonutChart,
} from '@/src/components/charts/CarbonCharts';
import { useEcoTrackStore } from '@/src/hooks/useEcoTrackStore';
import {
  formatCategoryLabel,
  formatDateTime,
  formatKg,
  formatPercent,
  formatTonnes,
} from '@/src/utils/formatters';

export default function ResultsPage() {
  const { isLoaded, latestAssessment } = useEcoTrackStore();

  return (
    <WorkspaceShell
      title="Assessment Results & Breakdown"
      description="Transparent line-by-line calculation breakdown, applied emission factors, and stated assumptions."
      actions={
        latestAssessment ? (
          <>
            <LinkButton href="/assessment" variant="outline" size="sm">
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Inputs</span>
            </LinkButton>
            <LinkButton href="/simulator" variant="primary" size="sm">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Simulate Reductions</span>
            </LinkButton>
          </>
        ) : undefined
      }
    >
      {!isLoaded ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#DCE2D8] bg-white" />
      ) : !latestAssessment ? (
        <EmptyAssessmentState
          title="No assessment results available yet"
          description="Complete the assessment form to inspect your monthly CO2e breakdown, applied factors, and annual estimate."
        />
      ) : (
        <div className="space-y-6">
          {/* Summary Banner */}
          <Card tone="forest" padding="lg">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="text-xs font-medium text-[#DDF3E5]">
                  Calculated Assessment · {formatDateTime(latestAssessment.createdAt)}
                </div>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-display text-4xl font-bold tabular-nums">
                    {formatKg(latestAssessment.totalMonthlyKgCo2e)}
                  </span>
                  <span className="text-sm text-[#DDF3E5]">kg CO2e / month</span>
                </div>
                <p className="mt-2 text-sm text-[#DDF3E5]/90">
                  Annual projection (12× monthly estimate):{' '}
                  <strong className="font-semibold text-white tabular-nums">
                    {formatKg(latestAssessment.totalAnnualKgCo2e, 0)} kg CO2e/yr
                  </strong>{' '}
                  ({formatTonnes(latestAssessment.totalAnnualKgCo2e)} tonnes/yr)
                </p>
              </div>

              <div className="flex flex-col gap-2 rounded-xl bg-white/10 p-4 text-sm">
                <div className="text-xs text-[#DDF3E5]">Primary Driver</div>
                <div className="font-display text-lg font-bold">
                  {formatCategoryLabel(latestAssessment.highestCategory)}
                </div>
                <div className="text-xs text-[#DDF3E5] tabular-nums">
                  {formatPercent(latestAssessment.highestCategorySharePct)} of monthly total
                </div>
              </div>
            </div>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card padding="md">
              <CardHeader title="Contribution Share" />
              <div className="mt-2">
                <CategoryDonutChart assessment={latestAssessment} />
              </div>
            </Card>
            <Card padding="md">
              <CardHeader title="Category Emissions (kg CO2e/month)" />
              <div className="mt-2">
                <CategoryBarChart assessment={latestAssessment} />
              </div>
            </Card>
          </div>

          {/* Detailed Category Cards */}
          {(
            ['transportation', 'electricity', 'lifestyle'] as const
          ).map((key) => {
            const cat = latestAssessment.categories[key];
            const pct =
              latestAssessment.totalMonthlyKgCo2e > 0
                ? (cat.monthlyKgCo2e / latestAssessment.totalMonthlyKgCo2e) * 100
                : 0;

            return (
              <Card key={key} padding="md">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE2D8] pb-4">
                  <div>
                    <div className="text-xs text-[#5A665C]">
                      {formatPercent(pct)} of total · {cat.isApproximate ? 'Approximate activity estimate' : 'Activity-based calculation'}
                    </div>
                    <h2 className="mt-1 font-display text-xl font-bold text-[#123B2A]">
                      {formatCategoryLabel(key)}
                    </h2>
                  </div>

                  <div className="text-right">
                    <div className="font-display text-2xl font-bold text-[#123B2A] tabular-nums">
                      {formatKg(cat.monthlyKgCo2e)} kg CO2e/mo
                    </div>
                    <div className="text-xs text-[#5A665C] tabular-nums">
                      {formatKg(cat.annualKgCo2e, 0)} kg/yr estimate
                    </div>
                  </div>
                </div>

                {cat.householdMonthlyKgCo2e !== undefined ? (
                  <div className="mt-4 rounded-lg bg-[#DDF3E5]/50 px-4 py-2.5 text-xs text-[#123B2A]">
                    Total household electricity emissions:{' '}
                    <strong className="tabular-nums">
                      {formatKg(cat.householdMonthlyKgCo2e)} kg CO2/month
                    </strong>{' '}
                    (divided across {latestAssessment.input.electricity.householdSize}{' '}
                    household member(s) for your personal share).
                  </div>
                ) : null}

                {/* Sub-breakdown table */}
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DCE2D8] text-xs text-[#5A665C]">
                        <th className="py-2 pr-4 font-medium">Component</th>
                        <th className="py-2 pr-4 font-medium">Formula & Inputs</th>
                        <th className="py-2 text-right font-medium">Monthly Output</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE2D8]">
                      {cat.subBreakdown.map((item) => (
                        <tr key={item.label}>
                          <td className="py-3 pr-4 font-medium text-[#123B2A]">
                            {item.label}
                          </td>
                          <td className="py-3 pr-4 font-mono text-xs text-[#5A665C]">
                            {item.detail}
                          </td>
                          <td className="py-3 text-right font-mono font-medium text-[#123B2A] tabular-nums whitespace-nowrap">
                            {formatKg(item.monthlyKgCo2e)} kg
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Provenance & Assumptions */}
                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#DCE2D8] pt-4 text-xs text-[#5A665C] md:grid-cols-2">
                  <div>
                    <div className="font-semibold text-[#123B2A]">
                      Applied Emission Factors
                    </div>
                    <ul className="mt-1.5 space-y-1">
                      {cat.appliedFactors.map((f) => (
                        <li key={f.factorId}>
                          {f.label}:{' '}
                          <span className="font-mono text-[#202820]">
                            {f.value} {f.unit}
                          </span>{' '}
                          ({f.sourceOrg}, {f.referenceYear})
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-[#123B2A]">
                      Scope & Assumptions
                    </div>
                    <p className="mt-1.5">{cat.gasScopeNote}</p>
                    <ul className="mt-1 list-disc pl-4 space-y-0.5">
                      {cat.assumptions.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <Link
              href="/sources"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F7A4D] hover:underline"
            >
              <span>Inspect full emission factor registry & citations</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>

            <LinkButton href="/recommendations" variant="secondary" size="md">
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>Explore Personalized Recommendations</span>
            </LinkButton>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
