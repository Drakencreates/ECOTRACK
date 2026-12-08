'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, CheckCircle2, Eye } from 'lucide-react';
import { WorkspaceShell } from '@/src/components/ui/WorkspaceShell';
import { Card, CardHeader } from '@/src/components/ui/Card';
import { Button, LinkButton } from '@/src/components/ui/Button';
import { EmptyAssessmentState } from '@/src/components/workspace/EmptyAssessmentState';
import { HistoricalTrendChart } from '@/src/components/charts/CarbonCharts';
import { useEcoTrackStore } from '@/src/hooks/useEcoTrackStore';
import { TRANSPORT_MODE_LABELS } from '@/src/data/emissionFactors';
import {
  formatCategoryLabel,
  formatDateTime,
  formatKg,
} from '@/src/utils/formatters';

export default function HistoryPage() {
  const router = useRouter();
  const {
    isLoaded,
    assessments,
    latestAssessment,
    selectAssessmentAsActive,
    deleteAssessment,
    clearAllData,
  } = useEcoTrackStore();

  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <WorkspaceShell
      title="Assessment History"
      description="All saved assessments are stored locally in your browser and recalculated deterministically from saved inputs."
      actions={
        assessments.length > 0 ? (
          confirmClear ? (
            <div className="flex items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  clearAllData();
                  setConfirmClear(false);
                }}
              >
                Confirm Clear All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmClear(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmClear(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear All Data</span>
            </Button>
          )
        ) : undefined
      }
    >
      {!isLoaded ? (
        <div className="h-64 animate-pulse rounded-xl border border-[#DCE2D8] bg-white" />
      ) : assessments.length === 0 ? (
        <EmptyAssessmentState
          title="No assessment history saved yet"
          description="Your completed carbon assessments will appear here so you can compare progress over time."
        />
      ) : (
        <div className="space-y-6">
          {assessments.length >= 2 ? (
            <Card padding="md">
              <CardHeader
                title="Progress Over Time"
                subtitle="Monthly emissions trajectory across saved assessments."
              />
              <div className="mt-4">
                <HistoricalTrendChart assessments={assessments} />
              </div>
            </Card>
          ) : (
            <Card tone="mint" padding="sm">
              <p className="text-xs text-[#123B2A]">
                Complete one more assessment after updating your habits to unlock the historical trend line chart.
              </p>
            </Card>
          )}

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DCE2D8] bg-[#F7F8F3] text-xs text-[#5A665C]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Summary Inputs</th>
                    <th className="px-4 py-3 font-medium">Top Source</th>
                    <th className="px-4 py-3 text-right font-medium">Monthly Total</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE2D8]">
                  {assessments.map((entry) => {
                    const isActive = latestAssessment?.id === entry.id;
                    return (
                      <tr
                        key={entry.id}
                        className={isActive ? 'bg-[#DDF3E5]/30' : 'bg-white'}
                      >
                        <td className="px-4 py-3.5 text-xs text-[#202820] whitespace-nowrap">
                          <div className="font-medium">
                            {formatDateTime(entry.createdAt)}
                          </div>
                          {isActive ? (
                            <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F7A4D]">
                              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                              <span>Active on Dashboard</span>
                            </div>
                          ) : null}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[#5A665C]">
                          {TRANSPORT_MODE_LABELS[entry.input.transport.primaryMode]} ·{' '}
                          <span className="tabular-nums">
                            {entry.input.electricity.monthlyKwh} kWh
                          </span>{' '}
                          · {entry.input.lifestyle.diet.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-[#123B2A]">
                          {formatCategoryLabel(entry.highestCategory)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-sm font-semibold text-[#123B2A] tabular-nums whitespace-nowrap">
                          {formatKg(entry.totalMonthlyKgCo2e)} kg
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {!isActive ? (
                              <button
                                type="button"
                                onClick={() => selectAssessmentAsActive(entry.id)}
                                className="rounded-md border border-[#DCE2D8] bg-white px-2.5 py-1 text-xs font-medium text-[#123B2A] hover:bg-[#F7F8F3] cursor-pointer"
                              >
                                Set Active
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => {
                                selectAssessmentAsActive(entry.id);
                                router.push('/results');
                              }}
                              className="inline-flex items-center gap-1 rounded-md border border-[#DCE2D8] bg-white px-2.5 py-1 text-xs font-medium text-[#123B2A] hover:bg-[#F7F8F3] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Results</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete assessment from ${formatDateTime(entry.createdAt)}`}
                              onClick={() => deleteAssessment(entry.id)}
                              className="rounded-md border border-transparent p-1.5 text-[#5A665C] hover:border-[#F3C6C3] hover:bg-[#FEF3F2] hover:text-[#B42318] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="flex justify-end">
            <LinkButton href="/assessment" variant="primary" size="md">
              New Assessment
            </LinkButton>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
