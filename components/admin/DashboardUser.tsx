'use client';

import { createContext, useContext, type ReactNode } from 'react';

type DashboardUser = { identifier: string; role: string; isAdmin: boolean };

const DashboardUserContext = createContext<DashboardUser | undefined>(undefined);

export function DashboardUserProvider({ user, children }: { user: DashboardUser; children: ReactNode }) {
  return <DashboardUserContext.Provider value={user}>{children}</DashboardUserContext.Provider>;
}

/** The signed-in staff member. Only decides what to show; the API checks every request itself. */
export function useDashboardUser(): DashboardUser {
  const user = useContext(DashboardUserContext);
  if (!user) throw new Error('useDashboardUser must be used within DashboardUserProvider');
  return user;
}
