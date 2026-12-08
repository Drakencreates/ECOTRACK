import React from 'react';
import { ClipboardList, ArrowRight } from 'lucide-react';
import { Card } from '@/src/components/ui/Card';
import { LinkButton } from '@/src/components/ui/Button';

export function EmptyAssessmentState({
  title = 'No carbon assessment completed yet',
  description = 'Complete a quick 3-step lifestyle assessment to calculate your monthly carbon footprint, explore category breakdowns, and simulate emission reductions.',
}: {
  title?: string;
  description?: string;
}) {
  return (
    <Card padding="lg" className="text-center max-w-2xl mx-auto my-6">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#DDF3E5] text-[#123B2A]">
        <ClipboardList className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-xl font-bold text-[#123B2A]">
        {title}
      </h2>
      <p className="mt-2 text-sm text-[#5A665C] leading-relaxed max-w-md mx-auto">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <LinkButton href="/assessment" variant="primary" size="md">
          <span>Calculate My Footprint</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </LinkButton>
        <LinkButton href="/sources" variant="outline" size="md">
          <span>View Methodology</span>
        </LinkButton>
      </div>
    </Card>
  );
}
