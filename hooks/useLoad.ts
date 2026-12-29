'use client';

import { useCallback, useEffect, useState } from 'react';

type State<T> = { data?: T; loading: boolean; failed: boolean };

/**
 * Loads data whenever `load` changes (wrap it in useCallback). A slow answer to an earlier
 * request never replaces a newer one, and the previous data stays while the next loads.
 */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ loading: true, failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState((s) => ({ ...s, loading: true, failed: false }));
    load().then(
      (data) => current && setState({ data, loading: false, failed: false }),
      () => current && setState((s) => ({ ...s, loading: false, failed: true }))
    );
    return () => {
      current = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
