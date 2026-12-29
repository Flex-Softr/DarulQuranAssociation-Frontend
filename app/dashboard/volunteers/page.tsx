'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useConfirmDialog } from '../../../components/common/ConfirmDialogProvider';
import { ContactLink, DetailSection } from '../../../components/admin/details';
import ReviewQueue, { type QueueActions, type QueueConfig } from '../../../components/admin/review/ReviewQueue';
import { StatusChip, buttonClass, type Tone } from '../../../components/admin/ui';
import { formatAge, formatWhenInText } from '../../../lib/dashboardFormat';
import { getImageUrl } from '../../../lib/imageUtils';
import {
  deleteVolunteerApplication,
  getVolunteerApplications,
  updateVolunteerApplicationStatus,
  type VolunteerApplication,
  type VolunteerStatus,
} from '../../../services/volunteers';

const STATUS: Record<VolunteerStatus, { label: string; tone: Tone }> = {
  pending: { label: 'To review', tone: 'waiting' },
  approved: { label: 'Approved', tone: 'good' },
  rejected: { label: 'Rejected', tone: 'bad' },
};

/** +880 and 01712345678 make +8801712345678 */
const fullNumber = (code?: string, number?: string) => {
  if (!number) return '';
  const digits = number.replace(/[^\d+]/g, '');
  return digits.startsWith('+') ? digits : `${code || '+880'}${digits.replace(/^0+/, '')}`;
};

const address = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(', ');
const currentAddress = (v: VolunteerApplication) =>
  address(v.currentFullAddress, v.currentUnion, v.currentUpazila, v.currentDistrict, v.currentDivision);
const permanentAddress = (v: VolunteerApplication) =>
  address(v.permanentFullAddress, v.permanentUnion, v.permanentUpazila, v.permanentDistrict, v.permanentDivision);

const CONFIG: QueueConfig<VolunteerApplication> = {
  title: 'Volunteers',
  description: 'Review volunteer applications from the website',
  noun: { one: 'application', many: 'applications' },
  searchPlaceholder: 'Name, phone or email',
  statuses: [
    { value: 'pending', label: 'To review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ],
  emptyMessage: { title: 'Nothing to review', text: 'New volunteer applications from the website will appear here.' },
  defaults: { q: '', status: 'pending', page: '1' },
  load: async ({ page, limit, status, search }) => {
    const { data, pagination } = await getVolunteerApplications({ page, limit, status: status as VolunteerStatus | undefined, searchTerm: search });
    return { rows: data, total: pagination?.totalItems ?? 0 };
  },
  sheet: {
    name: 'Volunteers',
    columns: [
      { header: 'Applied', width: 20, value: (v) => new Date(v.createdAt) },
      { header: 'Name', width: 26, value: (v) => v.name },
      { header: 'Father', width: 26, value: (v) => v.fatherName },
      { header: 'Mobile', width: 18, value: (v) => fullNumber(v.mobileCountryCode, v.mobileNumber) },
      { header: 'WhatsApp', width: 18, value: (v) => fullNumber(v.whatsappCountryCode, v.whatsappNumber) },
      { header: 'Email', width: 28, value: (v) => v.email },
      { header: 'Profession', width: 20, value: (v) => v.currentProfession },
      { header: 'Organization', width: 24, value: (v) => v.organizationName },
      { header: 'Current district', width: 18, value: (v) => v.currentDistrict },
      { header: 'Current address', width: 44, value: currentAddress },
      { header: 'Permanent address', width: 44, value: permanentAddress },
      { header: 'Education', width: 20, value: (v) => v.educationLevel },
      { header: 'Institution', width: 28, value: (v) => v.lastInstitutionName },
      { header: 'Volunteered before', width: 18, value: (v) => (v.wasVolunteer ? 'Yes' : 'No') },
      { header: 'Status', width: 12, value: (v) => STATUS[v.status]?.label },
    ],
  },
};

/** Profiles are typed by the applicant: a web address becomes a link, anything else stays text */
const profile = (value?: string) =>
  value && /^https?:\/\//i.test(value) ? (
    <a href={value} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-brand underline">{value}</a>
  ) : (
    value
  );

function Photo({ volunteer }: { volunteer: VolunteerApplication }) {
  const [broken, setBroken] = useState(false);
  if (!volunteer.profileImage || broken) return null;
  const src = getImageUrl(volunteer.profileImage);
  return (
    <a href={src} target="_blank" rel="noopener noreferrer" aria-label="Open the photo in a new tab">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={volunteer.name} onError={() => setBroken(true)} className="h-20 w-20 rounded-xl border border-dash-line object-cover" />
    </a>
  );
}

function Details({ volunteer: v }: { volunteer: VolunteerApplication }) {
  const whatsapp = fullNumber(v.whatsappCountryCode, v.whatsappNumber);
  return (
    <>
      <div className="flex flex-wrap items-center gap-4 px-5 py-4">
        <Photo volunteer={v} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-base font-semibold">{v.currentProfession}</span>
            <StatusChip tone={STATUS[v.status].tone}>{STATUS[v.status].label}</StatusChip>
          </div>
          <p className="text-dash-muted">Applied {formatWhenInText(v.createdAt)}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2.5">
          <ContactLink contact={fullNumber(v.mobileCountryCode, v.mobileNumber)} noun="applicant" />
          <ContactLink contact={v.email} noun="applicant" />
          {whatsapp && (
            <a href={`https://wa.me/${whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className={buttonClass()}>
              <MessageCircle aria-hidden className="h-4 w-4" /> WhatsApp
            </a>
          )}
        </div>
      </div>
      <DetailSection
        title="Contact"
        items={[
          ['Mobile', fullNumber(v.mobileCountryCode, v.mobileNumber)],
          ['Email', v.email],
          ['WhatsApp', whatsapp],
          ['Telegram', fullNumber(v.telegramCountryCode, v.telegramNumber)],
          ['Facebook', v.fbNotUsed ? 'Does not use Facebook' : profile(v.facebookId)],
          ['LinkedIn', profile(v.linkedinId)],
          ["Father's name", v.fatherName],
        ]}
      />
      <DetailSection
        title="Address"
        items={[
          ['Current', currentAddress(v)],
          ['Permanent', permanentAddress(v)],
          ['Country overseas', v.overseasCountry],
          ['Address overseas', v.overseasAddress],
        ]}
      />
      <DetailSection
        title="Work and education"
        items={[
          ['Organization', v.organizationName],
          ['Workplace', v.workplaceAddress],
          ['Education', v.educationLevel],
          ['Class or year', v.currentClassYear],
          ['Department or degree', v.departmentDegree],
          ['Institution', v.lastInstitutionName],
          ['Medium', v.educationMedium],
        ]}
      />
      {v.wasVolunteer ? (
        <DetailSection
          title="Volunteered before"
          items={[
            ['Project', v.previousProjectName],
            ['Place', v.previousProjectLocation],
            ['Batch', v.previousBatch],
            ['People helped', v.previousBeneficiariesCount?.toLocaleString('en-IN')],
          ]}
        />
      ) : (
        <DetailSection title="Volunteered before"><p className="text-dash-muted">No, this is the first time.</p></DetailSection>
      )}
    </>
  );
}

function Decision({ volunteer: v, actions: { busy, run } }: { volunteer: VolunteerApplication; actions: QueueActions }) {
  const confirm = useConfirmDialog();

  const decide = (next: VolunteerStatus, done: string) => run(() => updateVolunteerApplicationStatus(v._id, next), `${v.name}: ${done}.`);

  const remove = async () => {
    const ok = await confirm({ title: 'Delete this application?', description: `The application of ${v.name} will be deleted for good.` });
    if (ok) await run(() => deleteVolunteerApplication(v._id), 'Application deleted.');
  };

  return (
    <>
      {v.status === 'pending' && (
        <p className="w-full text-sm text-dash-muted">The website does not email volunteers about the decision, so let them know yourself.</p>
      )}
      {v.status !== 'approved' && (
        <button type="button" className={buttonClass('solid')} disabled={busy} onClick={() => decide('approved', 'approved')}>Approve volunteer</button>
      )}
      {v.status !== 'rejected' && (
        <button type="button" className={buttonClass('danger')} disabled={busy} onClick={() => decide('rejected', 'rejected')}>Reject</button>
      )}
      {v.status !== 'pending' && (
        <button type="button" className={buttonClass()} disabled={busy} onClick={() => decide('pending', 'moved back to review')}>Back to review</button>
      )}
      <button type="button" className={buttonClass('danger', 'border-transparent sm:ml-auto')} disabled={busy} onClick={remove}>Delete</button>
    </>
  );
}

export default function VolunteersPage() {
  return (
    <ReviewQueue
      config={CONFIG}
      row={(v) => (
        <>
          <span className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-semibold">{v.name}</span>
            <span className="flex-none text-sm text-dash-muted">{formatAge(v.createdAt)}</span>
          </span>
          <span className="mb-1.5 block truncate text-dash-muted">{v.currentProfession}, {v.currentDistrict}</span>
          <StatusChip tone={STATUS[v.status].tone}>{STATUS[v.status].label}</StatusChip>
        </>
      )}
      details={(v) => <Details volunteer={v} />}
      footer={(v, actions) => <Decision volunteer={v} actions={actions} />}
    />
  );
}
