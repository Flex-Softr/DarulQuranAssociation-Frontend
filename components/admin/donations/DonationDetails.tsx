'use client';

import { useState } from 'react';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { formatDay, formatFund, formatTaka } from '../../../lib/dashboardFormat';
import type { Donation } from '../../../services/donations';
import DetailPane from '../DetailPane';
import { StatusChip, buttonClass } from '../ui';
import { gatewayName, statusOf } from './filters';

const formatFull = (value?: string) =>
  value ? `${formatDay(value)}, ${new Date(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : 'Not recorded';

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button type="button" onClick={copy} className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-brand hover:underline">
      {state === 'copied' ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : label}</span>
    </button>
  );
}

/** Status, plus a mark on sandbox payments */
export function DonationStatusChips({ donation }: { donation: Donation }) {
  const { tone, label } = statusOf(donation.status);
  return (
    <span className="flex flex-wrap justify-end gap-1 md:justify-start">
      <StatusChip tone={tone}>{label}</StatusChip>
      {donation.isTest && <StatusChip tone="neutral">Test</StatusChip>}
    </span>
  );
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="border-t border-dash-line px-5 py-3">
    <dt className="text-sm text-dash-muted">{label}</dt>
    <dd className="break-words font-medium">{children}</dd>
  </div>
);

export default function DonationDetails({ donation, funds, onClose, onShowDonor }: {
  donation: Donation;
  funds: Record<string, string>;
  onClose: () => void;
  onShowDonor: (contact: string) => void;
}) {
  const status = statusOf(donation.status);
  const isEmail = donation.contact.includes('@');

  return (
    <DetailPane title="Donation details" onClose={onClose}>
      <div className="flex flex-col gap-2 px-5 py-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[30px] font-bold leading-tight tracking-tight">{formatTaka(donation.amount)}</span>
          <DonationStatusChips donation={donation} />
        </div>
        <p className="text-dash-muted">{donation.isTest ? 'A test payment made in the gateway\'s sandbox. No real money, and not counted in totals.' : status.note}</p>
      </div>
      <dl>
        <Row label="Donor">{donation.name || 'Name not given'}</Row>
        {donation.behalf && <Row label="On behalf of">{donation.behalf}</Row>}
        <Row label={isEmail ? 'Email' : 'Phone'}>{donation.contact}</Row>
        <Row label="Fund">{formatFund(donation.purpose, funds)}</Row>
        <Row label="Date">{formatFull(donation.createdAt)}</Row>
        {donation.updatedAt && donation.updatedAt !== donation.createdAt && <Row label="Last updated">{formatFull(donation.updatedAt)}</Row>}
        {donation.tran_id && (
          <Row label="Transaction ID">
            <span className="block break-all">{donation.tran_id}</span>
            <CopyButton key={donation.tran_id} text={donation.tran_id} label="Copy ID" />
          </Row>
        )}
        {donation.gateway && <Row label="Payment gateway">{gatewayName(donation.gateway)}</Row>}
        {donation.gatewayMethod && <Row label="Paid with">{donation.gatewayMethod}</Row>}
        {donation.gatewayTrxId && (
          <Row label="Gateway transaction ID">
            <span className="block break-all">{donation.gatewayTrxId}</span>
            <CopyButton key={donation.gatewayTrxId} text={donation.gatewayTrxId} label="Copy ID" />
          </Row>
        )}
      </dl>
      <div className="flex flex-wrap gap-2.5 border-t border-dash-line px-5 py-4">
        <a href={`${isEmail ? 'mailto' : 'tel'}:${encodeURIComponent(donation.contact).replace(/%40/g, '@').replace(/%2B/gi, '+')}`} className={buttonClass()}>
          {isEmail ? <Mail aria-hidden className="h-4 w-4" /> : <Phone aria-hidden className="h-4 w-4" />}
          {isEmail ? 'Email donor' : 'Call donor'}
        </a>
        <button type="button" className={buttonClass()} onClick={() => onShowDonor(donation.contact)}>All from this donor</button>
      </div>
    </DetailPane>
  );
}
