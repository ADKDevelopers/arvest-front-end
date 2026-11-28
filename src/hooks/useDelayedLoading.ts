import { useEffect, useState } from 'react';

/**
 * Prevents skeleton flicker on fast responses by delaying initial display (`delayMs`)
 * and enforcing a brief minimum visible window (`minDurationMs`) once shown.
 */
export function useDelayedLoading(
  isLoading: boolean,
  delayMs = 120,
  minDurationMs = 320
): boolean {
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [shownAt, setShownAt] = useState<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setShowSkeleton(true);
        setShownAt(Date.now());
      }, delayMs);
      return () => clearTimeout(timer);
    }

    if (showSkeleton && shownAt !== null) {
      const elapsed = Date.now() - shownAt;
      const remaining = Math.max(0, minDurationMs - elapsed);
      const timer = setTimeout(() => {
        setShowSkeleton(false);
        setShownAt(null);
      }, remaining);
      return () => clearTimeout(timer);
    }

    setShowSkeleton(false);
  }, [isLoading, delayMs, minDurationMs, showSkeleton, shownAt]);

  return showSkeleton;
}
