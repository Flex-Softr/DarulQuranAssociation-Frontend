'use client';

import { useEffect } from 'react';

/** Opens a page's "add" form when it is reached through a link ending in ?new=1 */
export function useOpenOnNew(open: () => void) {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('new') !== '1') return;
    open();
    // Drop the parameter so a refresh does not open the form again
    window.history.replaceState(null, '', window.location.pathname);
    // Only on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
