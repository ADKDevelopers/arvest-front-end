import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

interface NetworkContextValue {
  isOnline: boolean;
  isBackendReachable: boolean;
  isOfflineEffective: boolean;
  isReconnecting: boolean;
  justReconnected: boolean;
  lastSyncedAt: string;
  markBackendReachable: (reachable: boolean) => void;
  markSyncedNow: () => void;
  retryConnection: () => Promise<boolean>;
  registerReconnectHandler: (id: string, fn: () => void) => () => void;
}

const NetworkContext = createContext<NetworkContextValue | undefined>(undefined);

function formatNow(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isBackendReachable, setIsBackendReachable] = useState<boolean>(true);
  const [isReconnecting, setIsReconnecting] = useState<boolean>(false);
  const [justReconnected, setJustReconnected] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => formatNow());

  const reconnectHandlers = useRef<Map<string, () => void>>(new Map());
  const retryInFlight = useRef<boolean>(false);

  const runReconnectHandlers = useCallback(() => {
    reconnectHandlers.current.forEach((fn) => {
      try {
        fn();
      } catch {
        // Individual refresh handlers manage their own errors
      }
    });
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setIsBackendReachable(true);
      setLastSyncedAt(formatNow());
      setJustReconnected(true);
      runReconnectHandlers();
      setTimeout(() => setJustReconnected(false), 3200);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setJustReconnected(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [runReconnectHandlers]);

  const markBackendReachable = useCallback((reachable: boolean) => {
    setIsBackendReachable(reachable);
    if (reachable) {
      setLastSyncedAt(formatNow());
    }
  }, []);

  const markSyncedNow = useCallback(() => {
    setLastSyncedAt(formatNow());
  }, []);

  const retryConnection = useCallback(async (): Promise<boolean> => {
    if (retryInFlight.current) return false;
    retryInFlight.current = true;
    setIsReconnecting(true);

    try {
      await new Promise((r) => setTimeout(r, 450));
      const onlineNow = typeof navigator !== 'undefined' ? navigator.onLine : true;
      setIsOnline(onlineNow);
      if (onlineNow) {
        setIsBackendReachable(true);
        setLastSyncedAt(formatNow());
        setJustReconnected(true);
        runReconnectHandlers();
        setTimeout(() => setJustReconnected(false), 3000);
      }
      return onlineNow;
    } finally {
      setIsReconnecting(false);
      retryInFlight.current = false;
    }
  }, [runReconnectHandlers]);

  const registerReconnectHandler = useCallback((id: string, fn: () => void) => {
    reconnectHandlers.current.set(id, fn);
    return () => {
      reconnectHandlers.current.delete(id);
    };
  }, []);

  const isOfflineEffective = !isOnline || !isBackendReachable;

  return (
    <NetworkContext.Provider
      value={{
        isOnline,
        isBackendReachable,
        isOfflineEffective,
        isReconnecting,
        justReconnected,
        lastSyncedAt,
        markBackendReachable,
        markSyncedNow,
        retryConnection,
        registerReconnectHandler,
      }}
    >
      {children}
    </NetworkContext.Provider>
  );
};

export function useNetwork(): NetworkContextValue {
  const ctx = useContext(NetworkContext);
  if (!ctx) throw new Error('useNetwork must be used within NetworkProvider');
  return ctx;
}
