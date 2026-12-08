import React from 'react';
import { Navbar } from '@/src/components/ui/Navbar';
import { Footer } from '@/src/components/ui/Footer';
import { AssessmentWizard } from '@/src/components/assessment/AssessmentWizard';

export default function AssessmentPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F3]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-4xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#123B2A]">
            Personal Carbon Footprint Assessment
          </h1>
          <p className="mt-2 text-sm text-[#5A665C] max-w-2xl leading-relaxed">
            Complete three focused sections covering transportation, household electricity, and daily lifestyle habits. Draft inputs save automatically in your browser.
          </p>
        </div>

        <AssessmentWizard />
      </main>
      <Footer />
    </div>
  );
}
