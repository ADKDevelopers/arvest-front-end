import React from 'react';
import { LucideIcon, PackageOpen, Search } from 'lucide-react';
import { SkeletonDashboard } from './Skeleton';

export const PageHeader: React.FC<{
  title: string;
  description?: string;
  actions?: React.ReactNode;
}> = ({ title, description, actions }) => (
  <div className="mb-5 flex flex-col justify-between gap-3 sm:mb-6 sm:flex-row sm:items-center sm:gap-4">
    <div className="min-w-0">
      <h1 className="font-display text-[length:var(--heading-size)] font-bold tracking-tight text-[#17251D]">
        {title}
      </h1>
      {description && <p className="mt-1 text-xs text-[#718078] sm:text-sm">{description}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">{actions}</div>}
  </div>
);

export const SearchInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ value, onChange, placeholder = 'Search...', className = '' }) => (
  <div className={`relative ${className}`}>
    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#718078]" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="neu-inset h-10 w-full rounded-xl pr-3.5 pl-10 text-sm text-[#17251D] placeholder:text-[#718078]/75 focus:border-[#174D35] focus:ring-2 focus:ring-[#174D35]/10 focus:outline-none"
    />
  </div>
);

export const EmptyState: React.FC<{
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon: Icon = PackageOpen, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6EBE5] bg-white/70 px-6 py-14 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F8F3] text-[#174D35]">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="mt-4 font-display text-base font-semibold text-[#17251D]">{title}</h3>
    <p className="mt-1 max-w-sm text-sm text-[#718078]">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number }> = () => <SkeletonDashboard />;
