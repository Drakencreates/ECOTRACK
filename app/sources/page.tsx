'use client';

import React, { useMemo, useState } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { WorkspaceShell } from '@/src/components/ui/WorkspaceShell';
import { Card } from '@/src/components/ui/Card';
import { EMISSION_FACTORS } from '@/src/data/emissionFactors';
import { EmissionCategory } from '@/src/types/carbon';
import { formatCategoryLabel } from '@/src/utils/formatters';
import { cn } from '@/lib/utils';

type CategoryFilter = 'all' | EmissionCategory;

export default function SourcesPage() {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const factors = useMemo(() => {
    const all = Object.values(EMISSION_FACTORS);
    if (filter === 'all') return all;
    return all.filter((f) => f.category === filter);
  }, [filter]);

  return (
    <WorkspaceShell
      title="Emission Factor Methodology & Sources"
      description="Every calculation in EcoTrack uses documented, traceable emission factors with explicit gas scopes, boundaries, reference years, and source citations."
    >
      <div className="space-y-6">
        {/* Core Scientific Principles */}
        <Card tone="mint" padding="md">
          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#123B2A] mt-0.5" aria-hidden="true" />
            <div className="space-y-2 text-sm text-[#123B2A]">
              <h2 className="font-display font-bold">
                Methodological Integrity & Boundary Rules
              </h2>
              <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed">
                <li>
                  <strong>CO2 vs. CO2e Transparency:</strong> Indian grid (CEA) and India GHG Program transport factors report CO2, whereas passenger cars, aviation, and lifestyle benchmarks report CO2e. EcoTrack labels each factor explicitly rather than silently mixing scopes.
                </li>
                <li>
                  <strong>Per-Person vs. Household Allocation:</strong> Monthly electricity bill kWh is multiplied by the grid factor for total household emissions and then divided by household size so individual footprints are not inflated by multi-member homes.
                </li>
                <li>
                  <strong>Zero Double-Counting:</strong> Electric vehicle (BEV) emissions are computed dynamically from 0.15 kWh/km × your selected grid factor. Walking and cycling carry 0 direct operational emissions because dietary energy is accounted for separately in Lifestyle.
                </li>
                <li>
                  <strong>Approximate Lifestyle Estimates:</strong> Dietary, shopping, and waste figures represent published activity-tier estimates and are always labeled as approximate.
                </li>
              </ul>
            </div>
          </div>
        </Card>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#DCE2D8] bg-white p-1">
            {(
              [
                { id: 'all', label: `All Factors (${Object.keys(EMISSION_FACTORS).length})` },
                { id: 'transportation', label: 'Transportation' },
                { id: 'electricity', label: 'Electricity' },
                { id: 'lifestyle', label: 'Lifestyle' },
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
        </div>

        {/* Documented Factors List */}
        <div className="space-y-4">
          {factors.map((factor) => (
            <Card key={factor.id} padding="md">
              <div className="flex flex-col justify-between gap-3 border-b border-[#DCE2D8] pb-3 sm:flex-row sm:items-start">
                <div>
                  <div className="text-xs text-[#5A665C]">
                    {formatCategoryLabel(factor.category)} · {factor.geography} · Ref. {factor.referenceYear} · Scope: {factor.gasScope}
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#123B2A]">
                    {factor.label}
                  </h3>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <div className="font-mono text-lg font-bold text-[#1F7A4D] tabular-nums">
                    {factor.value}
                  </div>
                  <div className="text-xs text-[#5A665C]">{factor.unit}</div>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-4 text-xs text-[#5A665C] md:grid-cols-2">
                <div>
                  <span className="font-semibold text-[#123B2A]">Boundary: </span>
                  {factor.boundary}
                  <p className="mt-1.5 leading-relaxed">
                    <span className="font-semibold text-[#123B2A]">Methodology: </span>
                    {factor.methodologyNotes}
                  </p>
                </div>
                <div>
                  <p className="leading-relaxed">
                    <span className="font-semibold text-[#123B2A]">Assumptions: </span>
                    {factor.assumptions}
                  </p>
                  <div className="mt-2">
                    <a
                      href={factor.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#1F7A4D] hover:underline"
                    >
                      <span>
                        {factor.sourceOrg} — {factor.sourceTitle}
                      </span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </WorkspaceShell>
  );
}
