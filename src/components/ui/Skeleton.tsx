import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const SkeletonBlock: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div className={`ac-shimmer rounded-xl ${className}`} aria-hidden="true" />
);

export const SkeletonText: React.FC<{ lines?: number; className?: string }> = ({
  lines = 2,
  className = '',
}) => (
  <div className={`space-y-2 ${className}`} aria-hidden="true">
    {Array.from({ length: lines }).map((_, idx) => (
      <div
        key={idx}
        className={`ac-shimmer h-3 rounded-md ${idx === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'}`}
      />
    ))}
  </div>
);

export const SkeletonAvatar: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const dim = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  return <div className={`ac-shimmer shrink-0 rounded-full ${dim}`} aria-hidden="true" />;
};

export const SkeletonButton: React.FC<{ className?: string }> = ({ className = 'h-9 w-24' }) => (
  <div className={`ac-shimmer rounded-xl ${className}`} aria-hidden="true" />
);

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`neu-surface rounded-2xl p-5 ${className}`} aria-hidden="true">
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1 space-y-2.5">
        <SkeletonBlock className="h-3 w-24 rounded-md" />
        <SkeletonBlock className="h-7 w-32 rounded-lg" />
      </div>
      <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />
    </div>
    <div className="mt-4 flex items-center justify-between gap-3">
      <SkeletonBlock className="h-3 w-28 rounded-md" />
      <SkeletonBlock className="h-6 w-16 rounded-md" />
    </div>
  </div>
);

export const SkeletonTableRow: React.FC<{ columns?: number }> = ({ columns = 6 }) => (
  <tr aria-hidden="true">
    {Array.from({ length: columns }).map((_, idx) => (
      <td key={idx} className="px-4 py-3.5">
        {idx === 0 ? (
          <div className="flex items-center gap-3">
            <SkeletonAvatar size="sm" />
            <div className="space-y-1.5">
              <SkeletonBlock className="h-3 w-28 rounded-md" />
              <SkeletonBlock className="h-2.5 w-16 rounded-md" />
            </div>
          </div>
        ) : idx === columns - 1 ? (
          <div className="flex justify-end">
            <SkeletonButton className="h-7 w-16" />
          </div>
        ) : (
          <SkeletonBlock
            className={`h-3 rounded-md ${idx % 2 === 0 ? 'w-20' : 'w-28'}`}
          />
        )}
      </td>
    ))}
  </tr>
);

export const SkeletonTable: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 6,
  columns = 6,
}) => (
  <div
    className="neu-surface overflow-hidden rounded-2xl"
    role="status"
    aria-label="Loading table data"
  >
    <div className="border-b border-[#E6EBE5] bg-[#F7F8F3] px-4 py-3.5">
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
        {Array.from({ length: Math.min(columns, 6) }).map((_, idx) => (
          <SkeletonBlock key={idx} className="h-3 w-20 rounded-md" />
        ))}
      </div>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full">
        <tbody className="divide-y divide-[#E6EBE5]">
          {Array.from({ length: rows }).map((_, idx) => (
            <SkeletonTableRow key={idx} columns={columns} />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const SkeletonForm: React.FC<{ fields?: number }> = ({ fields = 6 }) => (
  <div
    className="neu-surface space-y-5 rounded-2xl p-6"
    role="status"
    aria-label="Loading form"
  >
    <SkeletonBlock className="h-5 w-44 rounded-lg" />
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {Array.from({ length: fields }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <SkeletonBlock className="h-3 w-24 rounded-md" />
          <SkeletonBlock className="h-10 w-full rounded-xl" />
        </div>
      ))}
    </div>
    <div className="flex justify-end gap-3 pt-2">
      <SkeletonButton className="h-10 w-24" />
      <SkeletonButton className="h-10 w-32" />
    </div>
  </div>
);

export const SkeletonSelectionList: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-2 p-1" role="status" aria-label="Loading selection options">
    {Array.from({ length: rows }).map((_, idx) => (
      <div
        key={idx}
        className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5"
      >
        <div className="flex flex-1 items-center gap-3">
          <SkeletonAvatar size="sm" />
          <div className="flex-1 space-y-1.5">
            <SkeletonBlock className="h-3.5 w-36 rounded-md" />
            <SkeletonBlock className="h-2.5 w-48 rounded-md" />
          </div>
        </div>
        <SkeletonBlock className="h-5 w-5 rounded-full" />
      </div>
    ))}
  </div>
);

export const SkeletonDashboard: React.FC = () => (
  <div className="space-y-6" role="status" aria-label="Loading page content">
    {/* Header skeleton */}
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div className="space-y-2">
        <SkeletonBlock className="h-7 w-56 rounded-lg" />
        <SkeletonBlock className="h-3.5 w-80 max-w-full rounded-md" />
      </div>
      <div className="flex gap-2">
        <SkeletonButton className="h-9 w-28" />
        <SkeletonButton className="h-9 w-32" />
      </div>
    </div>

    {/* KPI Cards skeleton */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>

    {/* Chart + Side widget skeleton */}
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="neu-surface rounded-2xl p-5 xl:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <SkeletonBlock className="h-5 w-44 rounded-lg" />
          <SkeletonBlock className="h-8 w-52 rounded-xl" />
        </div>
        <SkeletonBlock className="h-64 w-full rounded-xl" />
      </div>
      <div className="neu-surface space-y-4 rounded-2xl p-5">
        <SkeletonBlock className="h-5 w-36 rounded-lg" />
        <SkeletonBlock className="mx-auto h-36 w-36 rounded-full" />
        <SkeletonText lines={3} />
      </div>
    </div>
  </div>
);

export const SidebarSkeleton: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => (
  <div
    className="flex h-full flex-col bg-[#174D35] text-white dark:border-r dark:border-[#2A302D] dark:bg-[#151917]"
    role="status"
    aria-label="Loading navigation"
    aria-busy="true"
  >
    {/* Brand Top Placeholder */}
    <div
      className={`flex h-16 shrink-0 items-center border-b border-white/10 ${
        collapsed ? 'justify-center px-2' : 'justify-between px-4'
      }`}
    >
      <div className={`flex items-center ${collapsed ? 'justify-center' : 'min-w-0 gap-3'}`}>
        <div className="h-10 w-10 shrink-0 rounded-xl bg-white/15 motion-safe:animate-pulse" />
        {!collapsed && (
          <div className="space-y-1.5">
            <div className="h-4 w-24 rounded-md bg-white/20 motion-safe:animate-pulse" />
            <div className="h-2.5 w-20 rounded-md bg-white/15 motion-safe:animate-pulse" />
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="hidden h-7 w-7 shrink-0 rounded-lg bg-white/10 motion-safe:animate-pulse lg:block" />
      )}
    </div>

    {/* Navigation Groups Placeholder */}
    <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto overflow-x-hidden overscroll-contain px-3 py-4">
      {[
        { titleWidth: 'w-16', count: 1 },
        { titleWidth: 'w-28', count: 5 },
        { titleWidth: 'w-20', count: 4 },
        { titleWidth: 'w-24', count: 3 },
      ].map((group, gIdx) => (
        <div key={gIdx}>
          {!collapsed && (
            <div
              className={`mx-3 mb-2 h-2.5 ${group.titleWidth} rounded bg-white/15 motion-safe:animate-pulse`}
            />
          )}
          <div className="space-y-1">
            {Array.from({ length: group.count }).map((_, iIdx) => (
              <div
                key={iIdx}
                className={`flex items-center rounded-xl px-3 py-2.5 ${
                  collapsed ? 'justify-center px-2' : 'gap-3'
                }`}
              >
                <div className="h-[18px] w-[18px] shrink-0 rounded bg-white/20 motion-safe:animate-pulse" />
                {!collapsed && (
                  <div
                    className={`h-3.5 rounded-md bg-white/15 motion-safe:animate-pulse ${
                      iIdx % 2 === 0 ? 'w-28' : 'w-24'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Bottom Profile Placeholder */}
    <div className="border-t border-white/10 p-3">
      <div
        className={`flex items-center rounded-xl px-2 py-2 ${
          collapsed ? 'justify-center' : 'gap-3'
        }`}
      >
        <div className="h-9 w-9 shrink-0 rounded-full bg-white/20 motion-safe:animate-pulse" />
        {!collapsed && (
          <div className="flex-1 space-y-1.5">
            <div className="h-3.5 w-24 rounded-md bg-white/20 motion-safe:animate-pulse" />
            <div className="h-2.5 w-16 rounded-md bg-white/15 motion-safe:animate-pulse" />
          </div>
        )}
      </div>
    </div>
  </div>
);

export const HeaderSkeleton: React.FC = () => (
  <div
    className="flex h-16 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8"
    role="status"
    aria-label="Loading header"
    aria-busy="true"
  >
    {/* Left: Mobile toggle + Breadcrumb */}
    <div className="flex min-w-0 items-center gap-3">
      <SkeletonBlock className="h-9 w-9 rounded-xl lg:hidden" />
      <div className="hidden items-center gap-2 sm:flex">
        <SkeletonBlock className="h-3.5 w-20 rounded-md" />
        <SkeletonBlock className="h-3.5 w-3 rounded-sm" />
        <SkeletonBlock className="h-3.5 w-28 rounded-md" />
      </div>
      <SkeletonBlock className="h-5 w-32 rounded-md sm:hidden" />
    </div>

    {/* Center: Search */}
    <div className="hidden max-w-md flex-1 md:block">
      <SkeletonBlock className="h-10 w-full rounded-xl" />
    </div>

    {/* Right: Theme, Date, Actions, Profile */}
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <SkeletonBlock className="h-9 w-24 rounded-xl" />
      <SkeletonBlock className="hidden h-9 w-36 rounded-xl xl:block" />
      <SkeletonBlock className="h-9 w-9 rounded-xl" />
      <SkeletonBlock className="h-9 w-9 rounded-xl" />
      <SkeletonAvatar size="sm" />
    </div>
  </div>
);

const SkeletonListPage: React.FC = () => (
  <div className="space-y-6" role="status" aria-label="Loading page content">
    {/* Page Title & Action Bar */}
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div className="space-y-2">
        <SkeletonBlock className="h-7 w-52 rounded-lg" />
        <SkeletonBlock className="h-3.5 w-80 max-w-full rounded-md" />
      </div>
      <div className="flex flex-wrap gap-2">
        <SkeletonButton className="h-9 w-28" />
        <SkeletonButton className="h-9 w-36" />
      </div>
    </div>

    {/* Summary Metric Cards */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>

    {/* Filter & Search Bar */}
    <div className="neu-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
      <SkeletonBlock className="h-10 w-full max-w-sm rounded-xl" />
      <div className="flex flex-wrap gap-2">
        <SkeletonButton className="h-10 w-28" />
        <SkeletonButton className="h-10 w-28" />
      </div>
    </div>

    {/* Data Table */}
    <SkeletonTable rows={6} columns={5} />
  </div>
);

export const PageContentSkeleton: React.FC<{ pathname?: string }> = ({ pathname = '/' }) => {
  if (
    pathname === '/' ||
    pathname.startsWith('/reports') ||
    pathname.startsWith('/delivery-ops') ||
    pathname.startsWith('/dispatch-center')
  ) {
    return <SkeletonDashboard />;
  }

  if (
    pathname === '/products/new' ||
    pathname.includes('/edit') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/notifications') ||
    pathname.startsWith('/visibility')
  ) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading page content">
        <div className="space-y-2">
          <SkeletonBlock className="h-7 w-56 rounded-lg" />
          <SkeletonBlock className="h-3.5 w-80 max-w-full rounded-md" />
        </div>
        <SkeletonForm fields={8} />
      </div>
    );
  }

  return <SkeletonListPage />;
};
