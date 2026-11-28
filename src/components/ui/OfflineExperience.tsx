import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, CloudOff, RefreshCw, WifiOff } from 'lucide-react';
import { useNetwork } from '../../context/NetworkContext';

export const OfflineBanner: React.FC = () => {
  const {
    isOfflineEffective,
    isOnline,
    isReconnecting,
    justReconnected,
    lastSyncedAt,
    retryConnection,
  } = useNetwork();
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {(isOfflineEffective || justReconnected) && (
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: -10 }}
          animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.18 }}
          role="status"
          aria-live="polite"
          className="px-3 pt-3 sm:px-6 lg:px-8"
        >
          {justReconnected && !isOfflineEffective ? (
            <div className="mx-auto flex max-w-[var(--container-max)] items-center justify-between gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-2.5 text-xs dark:border-emerald-800/50 dark:bg-emerald-950/40">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2E8B57] dark:text-emerald-300" />
                <span className="font-semibold text-[#174D35] dark:text-emerald-200">
                  Back online — Connection restored.
                </span>
              </div>
              <span className="hidden text-[11px] text-[#718078] sm:inline">
                Synced at {lastSyncedAt}
              </span>
            </div>
          ) : (
            <div className="neu-surface-soft mx-auto flex max-w-[var(--container-max)] flex-wrap items-center justify-between gap-3 rounded-2xl border-amber-200/80 px-4 py-2.5 dark:border-amber-800/40">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#E7A83E] dark:bg-amber-950/50 dark:text-amber-300">
                  <WifiOff className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#17251D]">
                    {!isOnline ? "You're offline" : 'Connection interrupted'}
                  </p>
                  <p className="truncate text-[11px] text-[#718078]">
                    Your connection has been interrupted. We&apos;ll reconnect automatically.
                    {lastSyncedAt ? ` • Last synced ${lastSyncedAt}` : ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isReconnecting}
                onClick={() => void retryConnection()}
                className="neu-btn-secondary inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#174D35] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isReconnecting ? 'animate-spin' : ''}`} />
                {isReconnecting ? 'Checking...' : 'Retry'}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const OfflineState: React.FC<{
  title?: string;
  description?: string;
  lastUpdated?: string;
  onRetry?: () => void;
}> = ({
  title = "You're currently offline",
  description = "Your internet connection seems to be unavailable. Please check your connection. ArvestCart will reconnect automatically when you're back online.",
  lastUpdated,
  onRetry,
}) => {
  const { isReconnecting, lastSyncedAt, retryConnection } = useNetwork();

  const handleRetry = async () => {
    const ok = await retryConnection();
    if (ok && onRetry) onRetry();
  };

  return (
    <div
      className="neu-surface flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="neu-surface-soft flex h-14 w-14 items-center justify-center rounded-2xl text-[#174D35]">
        <CloudOff className="h-7 w-7" />
      </div>
      <h3 className="font-display mt-4 text-lg font-bold text-[#17251D]">{title}</h3>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#718078] sm:text-sm">
        {description}
      </p>
      <p className="mt-3 text-[11px] font-medium text-[#718078]">
        Last updated: <span className="font-semibold text-[#17251D]">{lastUpdated || lastSyncedAt}</span>
      </p>
      <button
        type="button"
        disabled={isReconnecting}
        onClick={() => void handleRetry()}
        className="neu-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 text-[#B7E66B] ${isReconnecting ? 'animate-spin' : ''}`} />
        {isReconnecting ? 'Reconnecting...' : 'Try Again'}
      </button>
    </div>
  );
};

export const RefreshingPill: React.FC<{ active: boolean; label?: string }> = ({
  active,
  label = 'Updating...',
}) => {
  if (!active) return null;
  return (
    <span className="neu-surface-soft inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-[#174D35]">
      <RefreshCw className="h-3 w-3 animate-spin text-[#2E8B57]" />
      {label}
    </span>
  );
};
