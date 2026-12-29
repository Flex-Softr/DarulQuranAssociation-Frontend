'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { TextField } from '../../../../components/admin/content/fields';
import { problems } from '../../../../components/admin/content/validate';
import { PageHeader, Panel, buttonClass } from '../../../../components/admin/ui';
import { RoleChoice } from '../../../../components/admin/users/roles';
import { useLeaveGuard } from '../../../../hooks/useLeaveGuard';
import { PASSWORD_HINT, emailProblem, nameProblem, passwordProblem } from '../../../../lib/accountRules';
import { users, type Role } from '../../../../services/Users';

const EMPTY = { fullName: '', email: '', password: '', role: 'editor' as Role };
type Values = typeof EMPTY;

const validate = (v: Values): { [K in keyof Values]?: string } =>
  problems({ fullName: nameProblem(v.fullName), email: emailProblem(v.email), password: passwordProblem(v.password) });

export default function AddStaffPage() {
  const router = useRouter();
  const [values, setValues] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState('');
  const errors = checked ? validate(values) : {};
  const set = (changes: Partial<Values>) => setValues((current) => ({ ...current, ...changes }));

  useLeaveGuard(!saving && Boolean(values.fullName || values.email || values.password));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecked(true);
    setFailure('');
    if (Object.keys(validate(values)).length) return;
    setSaving(true);
    try {
      await users.addStaff({ ...values, fullName: values.fullName.trim(), email: values.email.trim() });
      toast.success(`${values.fullName.trim()} can sign in now.`);
      router.push(`/dashboard/users?status=${values.role}`);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The account was not made. Try again.');
      setSaving(false);
    }
  };

  return (
    <div className="flex max-w-2xl flex-col gap-5">
      <Link href="/dashboard/users" className="inline-flex min-h-9 w-fit items-center gap-1.5 font-semibold text-brand hover:underline">
        <ArrowLeft aria-hidden className="h-4 w-4" /> Users and roles
      </Link>
      <PageHeader title="Add staff member" description="Give the person their email and password yourself. No email is sent." />
      <Panel className="p-5 md:p-6">
        <form noValidate onSubmit={submit}>
          <fieldset disabled={saving} className="flex flex-col gap-5">
            <TextField label="Full name" autoComplete="off" value={values.fullName} error={errors.fullName} onChange={(fullName) => set({ fullName })} />
            <TextField label="Email" type="email" autoComplete="off" value={values.email} error={errors.email} onChange={(email) => set({ email })} />
            {/* Shown as text, because the admin has to pass it on */}
            <TextField label="First password" autoComplete="off" spellCheck={false} value={values.password} error={errors.password} onChange={(password) => set({ password })} hint={errors.password ? undefined : `${PASSWORD_HINT} They can change it under Your profile.`} />
            <RoleChoice value={values.role} onChange={(role) => set({ role })} choices={['editor', 'admin']} />
            {failure && <p role="alert" className="font-medium text-[#a3221b]">{failure}</p>}
            <button type="submit" className={buttonClass('solid', 'self-start')}>{saving ? 'Adding…' : 'Add staff member'}</button>
          </fieldset>
        </form>
      </Panel>
    </div>
  );
}
