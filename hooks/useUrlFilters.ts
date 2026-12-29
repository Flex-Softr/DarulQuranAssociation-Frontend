'use client';

import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * List filters kept in the address bar, so refresh, back and shared links keep them.
 * `defaults` must be a constant; values equal to their default are left out of the address.
 */
export function useUrlFilters<K extends string>(defaults: Record<K, string>) {
  const params = useSearchParams();

  const filters = useMemo(() => {
    const values = { ...defaults };
    for (const key of Object.keys(defaults) as K[]) values[key] = params.get(key) ?? defaults[key];
    return values;
  }, [params, defaults]);

  /** Any change other than `page` itself goes back to the first page */
  const setFilters = useCallback(
    (changes: Partial<Record<K, string>>) => {
      const next = new URLSearchParams(window.location.search);
      if (!('page' in changes)) next.delete('page');
      for (const [key, value] of Object.entries(changes) as [K, string][]) {
        if (!value || value === defaults[key]) next.delete(key);
        else next.set(key, value);
      }
      const query = next.toString();
      window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
    },
    [defaults]
  );

  return [filters, setFilters] as const;
}
