'use client';

import { useEffect } from 'react';
import { useClinicStore } from '@/data/store';

export function StoreHydrator() {
  const hydrate = useClinicStore((s) => s.hydrate);

  useEffect(() => {
    const unsubscribe = hydrate();
    return unsubscribe;
  }, [hydrate]);

  return null;
}
