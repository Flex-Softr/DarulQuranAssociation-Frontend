'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { Plus } from 'lucide-react';
import { useConfirmDialog } from '../../../components/common/ConfirmDialogProvider';
import { TextField } from '../../../components/admin/content/fields';
import { problems } from '../../../components/admin/content/validate';
import { ContactLink, DetailSection } from '../../../components/admin/details';
import { useDashboardUser } from '../../../components/admin/DashboardUser';
import ReviewQueue, { type QueueActions, type QueueConfig } from '../../../components/admin/review/ReviewQueue';
import { StatusChip, buttonClass } from '../../../components/admin/ui';
import { ROLES, RoleChoice } from '../../../components/admin/users/roles';
import { emailProblem, nameProblem, phoneProblem } from '../../../lib/accountRules';
import { formatDay, formatTaka } from '../../../lib/dashboardFormat';
import { users, type Role, type User } from '../../../services/Users';

/** The shared list wants a name on every row */
type Person = User & { name: string; role: Role };

const contactOf = (person: User) => person.email || person.phone || '';

const CONFIG: QueueConfig<Person> = {
  title: 'Users and roles',
  description: 'People with an account, and what each of them may do here',
  noun: { one: 'account', many: 'accounts' },
  searchPlaceholder: 'Search by email',
  action: (
    <Link href={'/dashboard/users/new' as Route} className={buttonClass('solid')}><Plus aria-hidden className="h-4 w-4" /> Add staff member</Link>
  ),
  statuses: [
    { value: 'admin', label: 'Admins' },
    { value: 'editor', label: 'Editors' },
    { value: 'donors', label: 'Users' },
  ],
  emptyMessage: { title: 'No admins', text: 'People with the admin role appear here.' },
  defaults: { q: '', status: 'admin', page: '1' },
  load: async ({ page, limit, status, search }) => {
    const { rows, total } = await users.list({ page, limit, role: status as Role | undefined, searchTerm: search });
    return { rows: rows.map((user) => ({ ...user, name: user.fullName || contactOf(user), role: user.role ?? 'donors' })), total };
  },
  sheet: {
    name: 'Users',
    columns: [
      { header: 'Joined', width: 20, value: (p) => new Date(p.createdAt) },
      { header: 'Name', width: 28, value: (p) => p.fullName },
      { header: 'Email', width: 30, value: (p) => p.email },
      { header: 'Phone', width: 18, value: (p) => p.phone },
      { header: 'Role', width: 10, value: (p) => ROLES[p.role].label },
      { header: 'Donated (taka)', width: 16, value: (p) => p.totalDonate ?? 0 },
    ],
  },
};

const RoleChip = ({ role }: { role: Role }) => <StatusChip tone={role === 'donors' ? 'neutral' : 'good'}>{ROLES[role].label}</StatusChip>;

function Account({ person, isMe, actions: { busy, run } }: { person: Person; isMe: boolean; actions: QueueActions }) {
  const [fullName, setFullName] = useState(person.fullName);
  const [email, setEmail] = useState(person.email ?? '');
  const [phone, setPhone] = useState(person.phone ?? '');
  const [role, setRole] = useState(person.role);
  const [checked, setChecked] = useState(false);
  const confirm = useConfirmDialog();

  const changes = {
    ...(fullName.trim() !== person.fullName && { fullName: fullName.trim() }),
    ...(email.trim() !== (person.email ?? '') && { email: email.trim() }),
    ...(phone.trim() !== (person.phone ?? '') && { phone: phone.trim() }),
    ...(role !== person.role && { role }),
  };
  const errors: { fullName?: string; email?: string; phone?: string } = checked
    ? problems({
        fullName: nameProblem(fullName),
        // The API cannot remove an address or number once an account has it
        email: email.trim() || person.email ? emailProblem(email) : undefined,
        phone: phone.trim() || person.phone ? phoneProblem(phone) : undefined,
      })
    : {};
  const valid = !nameProblem(fullName) && !((email.trim() || person.email) && emailProblem(email)) && !((phone.trim() || person.phone) && phoneProblem(phone));

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (!valid) return;
    if (role === 'admin' && person.role !== 'admin') {
      const ok = await confirm({
        title: `Make ${person.name} an admin?`,
        description: 'Admins see all donations and personal details, and can change or delete everything.',
        confirmText: 'Make admin',
      });
      if (!ok) return;
    }
    await run(() => users.update(person._id, changes), 'The account was saved.');
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <RoleChip role={person.role} />
        {isMe && <span className="text-dash-muted">This is you</span>}
        <span className="text-dash-muted">Joined {formatDay(person.createdAt)}</span>
        <div className="flex w-full flex-wrap gap-2.5">
          {person.email && <ContactLink contact={person.email} noun="" />}
          {person.phone && <ContactLink contact={person.phone} noun="" />}
        </div>
      </div>
      <DetailSection title="Donations">
        <p className="text-dash-muted">
          {person.totalDonate ? <><strong className="font-semibold text-dash-ink">{formatTaka(person.totalDonate)}</strong> given in all. </> : 'No completed donations with this contact. '}
          {contactOf(person) && (
            <Link href={`/dashboard/donations?q=${encodeURIComponent(contactOf(person))}` as Route} className="font-semibold text-brand hover:underline">See donations</Link>
          )}
        </p>
      </DetailSection>
      <DetailSection title="Account">
        <form noValidate onSubmit={save} className="flex flex-col gap-4">
          <TextField label="Full name" value={fullName} error={errors.fullName} onChange={setFullName} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Email" type="email" optional={!person.email} value={email} error={errors.email} onChange={setEmail} />
            <TextField label="Phone" type="tel" optional={!person.phone} value={phone} error={errors.phone} onChange={setPhone} />
          </div>
          <RoleChoice value={role} onChange={setRole} choices={['admin', 'editor', 'donors']} disabled={isMe} />
          <p className="text-sm text-dash-muted">
            {isMe ? 'Another admin can change your role.' : 'A new role counts from the person’s next sign-in, or by itself after a short while.'}
          </p>
          <button type="submit" className={buttonClass('solid', 'self-start')} disabled={busy || !Object.keys(changes).length}>Save account</button>
        </form>
      </DetailSection>
    </>
  );
}

function Remove({ person, isMe, actions: { busy, run } }: { person: Person; isMe: boolean; actions: QueueActions }) {
  const confirm = useConfirmDialog();
  if (isMe) return <p className="text-dash-muted">You cannot delete your own account.</p>;

  const remove = async () => {
    const ok = await confirm({ title: `Delete the account of ${person.name}?`, description: 'They can no longer sign in. Their donations stay in the list.' });
    if (ok) await run(() => users.remove(person._id), 'The account was deleted.');
  };
  return <button type="button" className={buttonClass('danger')} disabled={busy} onClick={remove}>Delete account</button>;
}

export default function UsersPage() {
  const { identifier } = useDashboardUser();
  const isMe = (person: Person) => [person.email, person.phone].includes(identifier);
  return (
    <ReviewQueue
      config={CONFIG}
      row={(p) => (
        <>
          <span className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-semibold">{p.name}</span>
            {isMe(p) && <span className="flex-none text-sm text-dash-muted">You</span>}
          </span>
          <span className="mb-1.5 block truncate text-dash-muted">{contactOf(p)}</span>
          <RoleChip role={p.role} />
        </>
      )}
      details={(p, actions) => <Account person={p} isMe={isMe(p)} actions={actions} />}
      footer={(p, actions) => <Remove person={p} isMe={isMe(p)} actions={actions} />}
    />
  );
}
