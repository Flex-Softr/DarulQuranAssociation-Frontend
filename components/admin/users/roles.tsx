import type { Role } from '../../../services/Users';

export const ROLES: Record<Role, { label: string; can: string }> = {
  admin: { label: 'Admin', can: 'Everything, including donations, members and accounts' },
  editor: { label: 'Editor', can: 'Website content and messages' },
  donors: { label: 'User', can: 'Only their own profile on the website' },
};

export function RoleChoice({ value, onChange, choices, disabled }: { value: Role; onChange: (role: Role) => void; choices: Role[]; disabled?: boolean }) {
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-2 disabled:opacity-60">
      <legend className="mb-1.5 font-medium">Role</legend>
      {choices.map((role) => (
        <label key={role} className="flex cursor-pointer gap-3 rounded-lg border border-dash-line px-4 py-2.5 has-[:checked]:border-brand has-[:checked]:bg-dash-tint">
          <input type="radio" name="role" checked={value === role} onChange={() => onChange(role)} className="mt-1 h-5 w-5 flex-none accent-brand" />
          <span>
            <span className="block font-semibold">{ROLES[role].label}</span>
            <span className="text-dash-muted">{ROLES[role].can}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
