import React, { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { OfflineBanner } from '../ui/OfflineExperience';
import { PageContentSkeleton } from '../ui/Skeleton';

interface AppLayoutProps {
  isNavigationLoading?: boolean;
  isHeaderLoading?: boolean;
  isPageLoading?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  isNavigationLoading = false,
  isHeaderLoading = false,
  isPageLoading = false,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-[#F7F8F3] text-[#17251D]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        isNavigationLoading={isNavigationLoading}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
          onExpandSidebar={() => setSidebarCollapsed(false)}
          isHeaderLoading={isHeaderLoading}
        />
        <OfflineBanner />
        <main
          className="mx-auto w-full max-w-[var(--container-max)] min-w-0 flex-1 p-[var(--page-padding)]"
          aria-busy={isPageLoading || undefined}
        >
          {isPageLoading ? (
            <PageContentSkeleton pathname={location.pathname} />
          ) : (
            <Suspense fallback={<PageContentSkeleton pathname={location.pathname} />}>
              <Outlet />
            </Suspense>
          )}
        </main>
      </div>
    </div>
  );
};
