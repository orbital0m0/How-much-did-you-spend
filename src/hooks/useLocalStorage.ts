import { useSyncExternalStore, useCallback, useMemo, useRef } from 'react';

const SYNC_EVENT = 'local-storage-sync';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const initialValueRef = useRef(initialValue);

  const subscribe = useCallback((callback: () => void) => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === key) callback();
    };
    const handleSync = (e: Event) => {
      if ((e as CustomEvent).detail?.key === key) callback();
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, [key]);

  const getSnapshot = useCallback(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);

  const rawValue = useSyncExternalStore(subscribe, getSnapshot);

  const value = useMemo<T>(() => {
    if (rawValue === null) return initialValueRef.current;
    try {
      return JSON.parse(rawValue);
    } catch {
      return initialValueRef.current;
    }
  }, [rawValue]);

  const setValue = useCallback((newValue: T | ((prev: T) => T)) => {
    try {
      const currentRaw = localStorage.getItem(key);
      const current: T = currentRaw !== null ? JSON.parse(currentRaw) : initialValueRef.current;
      const valueToStore = newValue instanceof Function ? newValue(current) : newValue;
      localStorage.setItem(key, JSON.stringify(valueToStore));
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { key } }));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key]);

  return [value, setValue];
}
