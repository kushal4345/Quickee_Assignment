import { useEffect, useState } from 'react';
import { useBagStore } from '../store/bagStore';
import { useCheckoutStore } from '../store/checkoutStore';

/**
 * Waits for Zustand persist middleware to finish rehydrating from localStorage
 * before route guards evaluate empty-bag or missing-order redirects.
 */
export function useBagHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useBagStore.persist.hasHydrated());

  useEffect(() => {
    if (useBagStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = useBagStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    return () => unsub();
  }, []);

  return hydrated;
}

export function useCheckoutHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useCheckoutStore.persist.hasHydrated());

  useEffect(() => {
    if (useCheckoutStore.persist.hasHydrated()) {
      setHydrated(true);
      return;
    }
    const unsub = useCheckoutStore.persist.onFinishHydration(() => {
      setHydrated(true);
    });
    return () => unsub();
  }, []);

  return hydrated;
}
