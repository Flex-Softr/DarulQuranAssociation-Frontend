import './dashboard.css';
import DashboardShell from '../../components/admin/DashboardShell';
import { getCurrentUser } from '../../services/AuthService/server';
import { redirect } from 'next/navigation';

// Force dynamic rendering since we use cookies for authentication
export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  const identifier =
    (typeof user.identifier === 'string' && user.identifier) ||
    (typeof user.email === 'string' && user.email) ||
    'User';

  const role = typeof user.role === 'string' ? user.role : 'user';

  if (role !== 'admin' && role !== 'editor') {
    redirect('/profile');
  }

  return <DashboardShell user={{ identifier, role }}>{children}</DashboardShell>;
}
