'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  SlidersHorizontal,
  Lightbulb,
  History,
  BookOpen,
  PlusCircle,
} from 'lucide-react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { LinkButton } from './Button';
import { cn } from '@/lib/utils';

const WORKSPACE_NAV = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Results', href: '/results', icon: BarChart3 },
  { label: 'Simulator', href: '/simulator', icon: SlidersHorizontal },
  { label: 'Recommendations', href: '/recommendations', icon: Lightbulb },
  { label: 'History', href: '/history', icon: History },
  { label: 'Sources', href: '/sources', icon: BookOpen },
];

export function WorkspaceShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F3]">
      <Navbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        {/* Left Navigation Rail */}
        <aside className="w-full shrink-0 lg:w-60" aria-label="Workspace sections">
          <div className="rounded-xl border border-[#DCE2D8] bg-white p-3">
            <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
              {WORKSPACE_NAV.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0',
                      active
                        ? 'bg-[#DDF3E5] text-[#123B2A] font-semibold'
                        : 'text-[#5A665C] hover:bg-[#F7F8F3] hover:text-[#123B2A]'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 hidden border-t border-[#DCE2D8] pt-3 lg:block">
              <LinkButton href="/assessment" variant="primary" size="sm" className="w-full">
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>New Assessment</span>
              </LinkButton>
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="min-w-0 flex-1">
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#DCE2D8] pb-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#123B2A] sm:text-3xl">
                {title}
              </h1>
              {description ? (
                <p className="mt-1.5 text-sm text-[#5A665C] max-w-2xl leading-relaxed">
                  {description}
                </p>
              ) : null}
            </div>
            {actions ? <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div> : null}
          </div>

          {children}
        </main>
      </div>

      <Footer />
    </div>
  );
}
