import React from 'react';
import Link from 'next/link';
import { Leaf } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#DCE2D8] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#123B2A]"
            >
              <Leaf className="h-5 w-5 text-[#1F7A4D]" aria-hidden="true" />
              <span>EcoTrack</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#5A665C]">
              Measure Your Impact. Make Every Action Count. Transparent personal carbon footprint
              estimation grounded in published emission factors.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-[#123B2A]">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5A665C]">
              <li>
                <Link href="/assessment" className="hover:text-[#123B2A] transition-colors">
                  Carbon Assessment
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-[#123B2A] transition-colors">
                  Personal Dashboard
                </Link>
              </li>
              <li>
                <Link href="/simulator" className="hover:text-[#123B2A] transition-colors">
                  Reduction Simulator
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="hover:text-[#123B2A] transition-colors">
                  Recommendations
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-sm font-semibold text-[#123B2A]">Methodology & Transparency</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5A665C]">
              <li>
                <Link href="/sources" className="hover:text-[#123B2A] transition-colors">
                  Emission Factor Sources
                </Link>
              </li>
              <li>
                <Link href="/results" className="hover:text-[#123B2A] transition-colors">
                  Detailed Breakdown
                </Link>
              </li>
              <li>
                <Link href="/history" className="hover:text-[#123B2A] transition-colors">
                  Assessment History
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#DCE2D8] pt-6 text-xs text-[#5A665C] sm:flex-row sm:items-center">
          <p>
            EcoTrack Sustainability Platform · Data stored locally in your browser.
          </p>
          <p>
            All estimates cite documented emission factors (CEA India, India GHG Program, UK DESNZ).
          </p>
        </div>
      </div>
    </footer>
  );
}
