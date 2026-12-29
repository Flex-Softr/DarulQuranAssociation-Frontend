'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getContactMessages } from '../../services/contact';
import { getMemberApplications } from '../../services/memberApplication';
import { getVolunteerApplications } from '../../services/volunteers';

export type Counts = {
  members: number;
  payments: number;
  volunteers: number;
  messages: number;
};

type CountsState = {
  /** null while loading, or for a count that could not be loaded */
  counts: { [K in keyof Counts]: number | null };
  loading: boolean;
  /** Call after approving, rejecting, reading or deleting something */
  refresh: () => Promise<void>;
};

const empty = { members: null, payments: null, volunteers: null, messages: null };

const CountsContext = createContext<CountsState | undefined>(undefined);

type Countable = { success?: boolean; pagination?: { totalItems?: number } };

const total = (result: PromiseSettledResult<Countable> | undefined): number | null =>
  result?.status === 'fulfilled' && result.value?.success ? result.value.pagination?.totalItems ?? 0 : null;

export function DashboardCountsProvider({ isAdmin, children }: { isAdmin: boolean; children: ReactNode }) {
  const [counts, setCounts] = useState<CountsState['counts']>(empty);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const one = { page: 1, limit: 1 };
    // Members and volunteers are admin-only in the API
    const [messages, members, payments, volunteers] = await Promise.allSettled<Countable>([
      getContactMessages(1, 1, 'new'),
      ...(isAdmin
        ? [
            getMemberApplications({ ...one, status: 'pending_approval' }),
            getMemberApplications({ ...one, paymentStatus: 'pending_verification' }),
            getVolunteerApplications({ ...one, status: 'pending' }),
          ]
        : []),
    ]);
    setCounts({
      messages: total(messages),
      members: total(members),
      payments: total(payments),
      volunteers: total(volunteers),
    });
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => ({ counts, loading, refresh }), [counts, loading, refresh]);
  return <CountsContext.Provider value={value}>{children}</CountsContext.Provider>;
}

export function useDashboardCounts(): CountsState {
  const context = useContext(CountsContext);
  if (!context) throw new Error('useDashboardCounts must be used within DashboardCountsProvider');
  return context;
}
