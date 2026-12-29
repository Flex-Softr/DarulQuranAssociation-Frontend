'use client';

import { useConfirmDialog } from '../../../components/common/ConfirmDialogProvider';
import { ContactLink, CopyButton, DetailSection } from '../../../components/admin/details';
import PaymentSlip from '../../../components/admin/review/PaymentSlip';
import ReviewQueue, { type QueueActions, type QueueConfig } from '../../../components/admin/review/ReviewQueue';
import { StatusChip, buttonClass, type Tone } from '../../../components/admin/ui';
import { formatAge, formatTaka, formatWhenInText } from '../../../lib/dashboardFormat';
import {
  deleteMemberApplication,
  getMemberApplications,
  updateMemberApplicationPaymentStatus,
  updateMemberApplicationStatus,
  type MemberApplication,
  type MemberApplicationStatus,
  type MemberPaymentStatus,
} from '../../../services/memberApplication';

const TYPE = { lifetime: 'Lifetime member', donor: 'Donor member' };
const METHOD = { online: 'Online', bank_transfer: 'Bank transfer', bank_deposit: 'Bank deposit' };

const STATUS: Record<MemberApplicationStatus, { label: string; tone: Tone }> = {
  pending_approval: { label: 'To review', tone: 'waiting' },
  approved: { label: 'Approved', tone: 'good' },
  rejected: { label: 'Rejected', tone: 'bad' },
};

const PAYMENT: Record<MemberPaymentStatus, { label: string; tone: Tone; note: string }> = {
  completed: { label: 'Payment received', tone: 'good', note: 'The payment is confirmed.' },
  pending_verification: { label: 'Check payment', tone: 'waiting', note: 'Compare the slip with the bank account, then mark the payment.' },
  pending: { label: 'Not paid yet', tone: 'neutral', note: 'The applicant opened the online payment but did not finish it.' },
  failed: { label: 'Payment failed', tone: 'bad', note: 'No money was received.' },
  cancel: { label: 'Payment cancelled', tone: 'bad', note: 'The applicant cancelled the online payment. No money was received.' },
};

const CONFIG: QueueConfig<MemberApplication> = {
  title: 'Members',
  description: 'Review membership applications and check their payments',
  noun: { one: 'application', many: 'applications' },
  searchPlaceholder: 'Name, phone, email or transaction ID',
  statuses: [
    { value: 'pending_approval', label: 'To review' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ],
  emptyMessage: { title: 'Nothing to review', text: 'New membership applications from the website will appear here.' },
  filters: [
    { key: 'type', label: 'Member type', any: 'All member types', options: Object.entries(TYPE).map(([value, label]) => ({ value, label })) },
    {
      key: 'payment',
      label: 'Payment',
      any: 'Any payment',
      // No "cancelled" here: the API ignores it as a filter
      options: (['pending_verification', 'completed', 'pending', 'failed'] as const).map((value) => ({ value, label: PAYMENT[value].label })),
    },
  ],
  defaults: { q: '', status: 'pending_approval', page: '1', type: '', payment: '' },
  load: async ({ page, limit, status, search, filters }) => {
    const { data, pagination } = await getMemberApplications({
      page,
      limit,
      status: status as MemberApplicationStatus | undefined,
      searchTerm: search,
      // A mistyped address must not turn into an API error
      type: filters.type in TYPE ? (filters.type as MemberApplication['type']) : undefined,
      paymentStatus: filters.payment in PAYMENT ? (filters.payment as MemberPaymentStatus) : undefined,
    });
    return { rows: data, total: pagination?.totalItems ?? 0 };
  },
  sheet: {
    name: 'Members',
    columns: [
      { header: 'Applied', width: 20, value: (m) => new Date(m.createdAt) },
      { header: 'Name', width: 26, value: (m) => m.name },
      { header: 'Father', width: 26, value: (m) => m.fatherName },
      { header: 'Gender', width: 10, value: (m) => (m.gender === 'female' ? 'Female' : 'Male') },
      { header: 'Mobile', width: 18, value: (m) => m.mobile },
      { header: 'Email', width: 28, value: (m) => m.email },
      { header: 'Occupation', width: 20, value: (m) => m.occupation },
      { header: 'Address', width: 40, value: (m) => m.address },
      { header: 'Overseas', width: 10, value: (m) => (m.isOverseas ? 'Yes' : 'No') },
      { header: 'Reference', width: 20, value: (m) => m.reference },
      { header: 'Member type', width: 16, value: (m) => TYPE[m.type] },
      { header: 'Amount (BDT)', width: 14, value: (m) => m.amount },
      { header: 'Payment method', width: 16, value: (m) => METHOD[m.paymentMethod] },
      { header: 'Payment', width: 18, value: (m) => PAYMENT[m.paymentStatus]?.label },
      { header: 'Transaction ID', width: 28, value: (m) => m.transactionId || m.tran_id },
      { header: 'Application', width: 12, value: (m) => STATUS[m.applicationStatus]?.label },
    ],
  },
};

function Details({ member, actions }: { member: MemberApplication; actions: QueueActions }) {
  const payment = PAYMENT[member.paymentStatus] ?? PAYMENT.pending;
  const slip = member.paymentDocumentUrl || member.paymentDocument;
  const transaction = member.transactionId || member.tran_id;
  const setPayment = (status: MemberPaymentStatus, done: string) =>
    actions.run(() => updateMemberApplicationPaymentStatus(member._id, status), done);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 py-4">
        <span className="text-[26px] font-bold leading-tight tracking-tight">{formatTaka(member.amount)}</span>
        <StatusChip tone="neutral">{TYPE[member.type]}</StatusChip>
        <StatusChip tone={STATUS[member.applicationStatus].tone}>{STATUS[member.applicationStatus].label}</StatusChip>
        <span className="w-full text-dash-muted">Applied {formatWhenInText(member.createdAt)}</span>
      </div>

      <section className="border-t border-dash-line px-5 py-4">
        <div className="mb-1 flex flex-wrap items-center gap-3">
          <h3 className="font-semibold">Payment</h3>
          <StatusChip tone={payment.tone}>{payment.label}</StatusChip>
        </div>
        <p className="mb-3 text-dash-muted">{payment.note}</p>
        <dl className="mb-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-dash-muted">Method</dt>
            <dd className="font-medium">{METHOD[member.paymentMethod]}</dd>
          </div>
          {transaction && (
            <div className="min-w-0">
              <dt className="text-sm text-dash-muted">Transaction ID</dt>
              <dd className="break-all font-medium">{transaction}</dd>
              <CopyButton text={transaction} label="Copy ID" />
            </div>
          )}
        </dl>
        {slip && <PaymentSlip url={slip} />}
        <div className="mt-4 flex flex-wrap gap-2.5 empty:hidden">
          {member.paymentStatus !== 'completed' && (
            <button type="button" className={buttonClass()} disabled={actions.busy} onClick={() => setPayment('completed', 'Payment marked as received.')}>
              Mark payment as received
            </button>
          )}
          {member.paymentStatus === 'pending_verification' && (
            <button type="button" className={buttonClass('danger')} disabled={actions.busy} onClick={() => setPayment('failed', 'Payment marked as not received.')}>
              Not received
            </button>
          )}
          {/* Online payments are confirmed by the gateway; only a bank payment can be marked by mistake */}
          {member.paymentMethod !== 'online' && ['completed', 'failed'].includes(member.paymentStatus) && (
            <button type="button" className={buttonClass()} disabled={actions.busy} onClick={() => setPayment('pending_verification', 'Payment set back to be checked.')}>
              Check payment again
            </button>
          )}
        </div>
        {member.email && <p className="mt-2 text-sm text-dash-muted">The applicant gets an email each time you change this.</p>}
      </section>

      <DetailSection
        title="Applicant"
        items={[
          ['Mobile', member.mobile],
          ['Email', member.email],
          ["Father's name", member.fatherName],
          ['Gender', member.gender === 'female' ? 'Female' : 'Male'],
          ['Occupation', member.occupation],
          ['Reference', member.reference],
          ['Lives overseas', member.isOverseas ? 'Yes' : 'No'],
          ['Address', member.address],
        ]}
      >
        <div className="mt-4 flex flex-wrap gap-2.5">
          {member.mobile && <ContactLink contact={member.mobile} noun="applicant" />}
          {member.email && <ContactLink contact={member.email} noun="applicant" />}
        </div>
      </DetailSection>

      {member.sslcommerzData && Object.keys(member.sslcommerzData).length > 0 && (
        <details className="border-t border-dash-line px-5 py-3">
          <summary className="cursor-pointer py-1 font-semibold">Details from the payment gateway</summary>
          <dl className="mt-2 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {Object.entries(member.sslcommerzData).filter(([, value]) => value !== null && value !== '').map(([key, value]) => (
              <div key={key} className="min-w-0">
                <dt className="text-dash-muted">{key.replace(/_/g, ' ')}</dt>
                <dd className="break-words">{typeof value === 'object' ? JSON.stringify(value) : String(value)}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </>
  );
}

function Decision({ member, actions: { busy, run } }: { member: MemberApplication; actions: QueueActions }) {
  const confirm = useConfirmDialog();
  const status = member.applicationStatus;
  const told = member.email ? ` ${member.email} will get an email about it.` : ' There is no email address, so let the applicant know yourself.';

  const decide = async (next: MemberApplicationStatus) => {
    const unpaid = next === 'approved' && member.paymentStatus !== 'completed';
    if (next !== 'approved' || unpaid) {
      const ok = await confirm({
        title: unpaid ? 'Approve without a confirmed payment?' : next === 'rejected' ? 'Reject this application?' : 'Move this application back to review?',
        description: `${unpaid ? 'The payment for this application has not been marked as received.' : `This changes the application of ${member.name}.`}${told}`,
        confirmText: { approved: 'Approve anyway', rejected: 'Reject', pending_approval: 'Move back' }[next],
        confirmVariant: next === 'rejected' ? 'danger' : 'primary',
      });
      if (!ok) return;
    }
    const done = { approved: 'approved', rejected: 'rejected', pending_approval: 'moved back to review' }[next];
    await run(() => updateMemberApplicationStatus(member._id, next), `${member.name}: ${done}.`);
  };

  const remove = async () => {
    const ok = await confirm({
      title: 'Delete this application?',
      description: `The application of ${member.name} and its bank slip will be deleted for good.`,
    });
    if (ok) await run(() => deleteMemberApplication(member._id), 'Application deleted.');
  };

  return (
    <>
      {status !== 'approved' && (
        <button type="button" className={buttonClass('solid')} disabled={busy} onClick={() => decide('approved')}>Approve member</button>
      )}
      {status !== 'rejected' && (
        <button type="button" className={buttonClass('danger')} disabled={busy} onClick={() => decide('rejected')}>Reject</button>
      )}
      {status !== 'pending_approval' && (
        <button type="button" className={buttonClass()} disabled={busy} onClick={() => decide('pending_approval')}>Back to review</button>
      )}
      {/* The API refuses to delete an approved member */}
      {status !== 'approved' && (
        <button type="button" className={buttonClass('danger', 'border-transparent sm:ml-auto')} disabled={busy} onClick={remove}>Delete</button>
      )}
    </>
  );
}

export default function MembersPage() {
  return (
    <ReviewQueue
      config={CONFIG}
      row={(member) => (
        <>
          <span className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-semibold">{member.name}</span>
            <span className="flex-none text-sm text-dash-muted">{formatAge(member.createdAt)}</span>
          </span>
          <span className="mb-1.5 block text-dash-muted">{TYPE[member.type]}, {formatTaka(member.amount)}</span>
          <StatusChip tone={(PAYMENT[member.paymentStatus] ?? PAYMENT.pending).tone}>{(PAYMENT[member.paymentStatus] ?? PAYMENT.pending).label}</StatusChip>
        </>
      )}
      details={(member, actions) => <Details member={member} actions={actions} />}
      footer={(member, actions) => <Decision member={member} actions={actions} />}
    />
  );
}
