'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Leaf } from 'lucide-react';
import { LinkButton } from './Button';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Dashboard', href: '/dashboard' },
  { label: 'Simulator', href: '/simulator' },
  { label: 'Sources', href: '/sources' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE2D8] bg-[#F7F8F3]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#123B2A] whitespace-nowrap shrink-0"
        >
          <Leaf className="h-5 w-5 text-[#1F7A4D]" aria-hidden="true" />
          <span>EcoTrack</span>
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5A665C]"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : !item.href.includes('#') && pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'py-1 transition-colors duration-150 whitespace-nowrap shrink-0 border-b-2',
                  isActive
                    ? 'border-[#1F7A4D] text-[#123B2A] font-semibold'
                    : 'border-transparent hover:text-[#123B2A] hover:border-[#65B98A]'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <LinkButton
            href="/assessment"
            size="sm"
            variant="primary"
            className="hidden sm:inline-flex"
          >
            Calculate Footprint
          </LinkButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DCE2D8] bg-white text-[#123B2A] md:hidden cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div className="border-t border-[#DCE2D8] bg-white px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : !item.href.includes('#') && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#DDF3E5] text-[#123B2A] font-semibold'
                      : 'text-[#202820] hover:bg-[#F7F8F3]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2 border-t border-[#DCE2D8]">
              <LinkButton
                href="/assessment"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setMobileOpen(false)}
              >
                Calculate Footprint
              </LinkButton>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
