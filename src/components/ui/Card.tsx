import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  tone?: 'default' | 'mint' | 'forest';
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

const toneMap = {
  default: 'bg-white border border-[#DCE2D8] text-[#202820]',
  mint: 'bg-[#DDF3E5]/55 border border-[#C1E4CE] text-[#123B2A]',
  forest: 'bg-[#123B2A] border border-[#123B2A] text-white',
};

export function Card({
  children,
  className,
  padding = 'md',
  tone = 'default',
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl transition-colors duration-150',
        toneMap[tone],
        paddingMap[padding],
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <h2 className="font-display text-lg font-semibold text-[#123B2A] tracking-tight">
          {title}
        </h2>
        {subtitle ? (
          <p className="mt-1 text-sm text-[#5A665C] leading-relaxed">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
