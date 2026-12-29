import { redirect } from 'next/navigation';

/** The dashboard used to live here */
export default function OldAdminAddress(): never {
  redirect('/dashboard');
}
