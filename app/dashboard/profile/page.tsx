'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Section, TextField } from '../../../components/admin/content/fields';
import { problems } from '../../../components/admin/content/validate';
import { LoadFailed } from '../../../components/admin/list';
import { PageHeader, Panel, Skeleton, buttonClass } from '../../../components/admin/ui';
import { useLoad } from '../../../hooks/useLoad';
import { PASSWORD_HINT, nameProblem, passwordProblem, phoneProblem } from '../../../lib/accountRules';
import { logoutRequest } from '../../../lib/tokenUtils';
import { account } from '../../../services/account';
import type { User } from '../../../services/Users';

const messageOf = (error: unknown) => (error instanceof Error ? error.message : 'That was not saved. Try again.');

const Failure = ({ children }: { children: string }) => (children ? <p role="alert" className="font-medium text-[#a3221b]">{children}</p> : null);

function Details({ user, onSaved }: { user: User; onSaved: () => void }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [failure, setFailure] = useState('');

  const found: { fullName?: string; phone?: string } = problems({
    fullName: nameProblem(fullName),
    // The API cannot remove a number once an account has it
    phone: phone.trim() || user.phone ? phoneProblem(phone) : undefined,
  });
  const errors = checked ? found : {};
  const changed = fullName.trim() !== user.fullName || phone.trim() !== (user.phone ?? '');

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecked(true);
    setFailure('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await account.update({ fullName: fullName.trim(), ...(phone.trim() && { phone: phone.trim() }) });
      toast.success('Your details were saved.');
      onSaved();
    } catch (error) {
      setFailure(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section title="Your details">
      <form noValidate onSubmit={save} className="flex flex-col gap-5">
        <TextField label="Full name" autoComplete="name" value={fullName} error={errors.fullName} onChange={setFullName} />
        <TextField label="Phone" type="tel" autoComplete="tel" optional={!user.phone} value={phone} error={errors.phone} onChange={setPhone} />
        <div>
          <p className="font-medium">Email</p>
          <p className="break-all">{user.email || 'None'}</p>
          <p className="text-sm text-dash-muted">An admin can change it under Users and roles.</p>
        </div>
        <Failure>{failure}</Failure>
        <button type="submit" className={buttonClass('solid', 'self-start')} disabled={busy || !changed}>{busy ? 'Saving…' : 'Save details'}</button>
      </form>
    </Section>
  );
}

function Password() {
  const router = useRouter();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const [failure, setFailure] = useState('');

  const found: { current?: string; next?: string; again?: string } = problems({
    current: current ? undefined : 'Write your current password.',
    next: passwordProblem(next) ?? (next === current ? 'Choose a password that is not the current one.' : undefined),
    again: again === next ? undefined : 'The two new passwords are not the same.',
  });
  const errors = checked ? found : {};
  const type = visible ? 'text' : 'password';

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecked(true);
    setFailure('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await account.changePassword(current, next);
      toast.success('Your password was changed. Sign in with the new one.');
      await logoutRequest();
      router.push('/login');
    } catch (error) {
      setFailure(messageOf(error));
      setBusy(false);
    }
  };

  return (
    <Section title="Password" description="After a change you are signed out everywhere and sign in again.">
      <form noValidate onSubmit={save} className="flex flex-col gap-5">
        <TextField label="Current password" type={type} autoComplete="current-password" value={current} error={errors.current} onChange={setCurrent} />
        <TextField label="New password" type={type} autoComplete="new-password" value={next} error={errors.next} hint={errors.next ? undefined : PASSWORD_HINT} onChange={setNext} />
        <TextField label="New password again" type={type} autoComplete="new-password" value={again} error={errors.again} onChange={setAgain} />
        <label className="flex min-h-11 w-fit items-center gap-2.5">
          <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} className="h-5 w-5 accent-brand" /> Show passwords
        </label>
        <Failure>{failure}</Failure>
        <button type="submit" className={buttonClass('solid', 'self-start')} disabled={busy}>{busy ? 'Changing…' : 'Change password'}</button>
      </form>
    </Section>
  );
}

export default function ProfilePage() {
  const { data: user, failed, reload } = useLoad(account.get);
  return (
    <div className="flex max-w-5xl flex-col gap-5">
      <PageHeader title="Your profile" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {failed ? (
          <Panel><LoadFailed what="Your details" onRetry={reload} /></Panel>
        ) : user ? (
          <Details user={user} onSaved={reload} />
        ) : (
          <Panel className="flex flex-col gap-4 p-6"><Skeleton className="h-7 w-40" /><Skeleton className="h-11" /><Skeleton className="h-11" /></Panel>
        )}
        <Password />
      </div>
    </div>
  );
}
