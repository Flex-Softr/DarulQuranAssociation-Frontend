import type { Route } from 'next';
import {
  BadgeCheck, FileText, HandHeart, HeartHandshake, House, Images, LayoutGrid, Mail, Megaphone, Presentation, Tags, Users,
  type LucideIcon,
} from 'lucide-react';
import type { Counts } from './DashboardCounts';

export type NavItem = {
  href: Route;
  label: string;
  icon: LucideIcon;
  /** Hidden from editors: the API for this section is admin-only */
  adminOnly?: boolean;
  count?: keyof Counts;
};

export type NavGroup = { title?: string; items: NavItem[] };

const NAV: NavGroup[] = [
  { items: [{ href: '/dashboard' as Route, label: 'Overview', icon: House }] },
  {
    title: 'Giving',
    items: [
      { href: '/dashboard/donations' as Route, label: 'Donations', icon: HandHeart, adminOnly: true },
      { href: '/dashboard/donation-categories' as Route, label: 'Donation categories', icon: Tags },
    ],
  },
  {
    title: 'Website',
    items: [
      { href: '/dashboard/programs' as Route, label: 'Programs', icon: LayoutGrid },
      { href: '/dashboard/blogs' as Route, label: 'Activities', icon: FileText },
      { href: '/dashboard/notices' as Route, label: 'Notices', icon: Megaphone },
      { href: '/dashboard/gallery' as Route, label: 'Gallery', icon: Images },
      { href: '/dashboard/hero' as Route, label: 'Hero images', icon: Presentation },
    ],
  },
  {
    title: 'People',
    items: [
      { href: '/dashboard/members' as Route, label: 'Members', icon: BadgeCheck, adminOnly: true, count: 'members' },
      { href: '/dashboard/volunteers' as Route, label: 'Volunteers', icon: HeartHandshake, adminOnly: true, count: 'volunteers' },
      { href: '/dashboard/contact-messages' as Route, label: 'Messages', icon: Mail, count: 'messages' },
      { href: '/dashboard/users' as Route, label: 'Users and roles', icon: Users, adminOnly: true },
    ],
  },
];

export const navFor = (isAdmin: boolean): NavGroup[] =>
  NAV.map((group) => ({ ...group, items: group.items.filter((item) => isAdmin || !item.adminOnly) })).filter(
    (group) => group.items.length > 0
  );

export const isActive = (href: string, pathname: string): boolean => {
  if (href === '/dashboard') return pathname === '/dashboard';
  // The "create admin" form belongs to Users
  if (href === '/dashboard/users' && pathname.startsWith('/dashboard/admin-users')) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
};
