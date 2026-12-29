'use client';

import { Mail } from 'lucide-react';
import { useConfirmDialog } from '../../../components/common/ConfirmDialogProvider';
import { CopyButton } from '../../../components/admin/details';
import ReviewQueue, { type QueueActions, type QueueConfig } from '../../../components/admin/review/ReviewQueue';
import { StatusChip, buttonClass, type Tone } from '../../../components/admin/ui';
import { formatAge, formatWhenInText } from '../../../lib/dashboardFormat';
import { deleteContactMessage, getContactMessages, updateContactMessageStatus, type ContactMessage } from '../../../services/contact';

type Status = ContactMessage['status'];

const STATUS: Record<Status, { label: string; tone: Tone }> = {
  new: { label: 'New', tone: 'waiting' },
  read: { label: 'Read', tone: 'good' },
  archived: { label: 'Archived', tone: 'neutral' },
};

const CONFIG: QueueConfig<ContactMessage> = {
  title: 'Messages',
  description: 'Sent with the contact and newsletter forms on the website',
  noun: { one: 'message', many: 'messages' },
  statuses: (Object.keys(STATUS) as Status[]).map((value) => ({ value, label: STATUS[value].label })),
  emptyMessage: { title: 'No new messages', text: 'New messages from the website will appear here.' },
  defaults: { q: '', status: 'new', page: '1' },
  load: async ({ page, limit, status }) => {
    const { data, pagination } = await getContactMessages(page, limit, status as Status | undefined);
    return { rows: data, total: pagination.totalItems };
  },
  sheet: {
    name: 'Messages',
    columns: [
      { header: 'Received', width: 20, value: (m) => new Date(m.createdAt) },
      { header: 'Name', width: 26, value: (m) => m.name },
      { header: 'Email', width: 30, value: (m) => m.email },
      { header: 'Subject', width: 34, value: (m) => m.subject },
      { header: 'Message', width: 70, value: (m) => m.message },
      { header: 'Status', width: 12, value: (m) => STATUS[m.status]?.label },
    ],
  },
};

/** Opens the mail app with the subject and the original message filled in. Long messages are cut, because mail apps drop long links. */
const replyLink = (m: ContactMessage) => {
  const quoted = m.message.slice(0, 800).split('\n').map((line) => `> ${line}`).join('\r\n');
  const subject = `Re: ${m.subject || 'Your message to Darul Quran Welfare Association'}`;
  return `mailto:${encodeURIComponent(m.email).replace(/%40/g, '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`\r\n\r\n${m.name}:\r\n${quoted}`)}`;
};

function Message({ message: m }: { message: ContactMessage }) {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="break-all font-medium">{m.email}</span>
        <CopyButton text={m.email} label="Copy" />
        <span className="ml-auto"><StatusChip tone={STATUS[m.status].tone}>{STATUS[m.status].label}</StatusChip></span>
      </div>
      <p className="text-dash-muted">Received {formatWhenInText(m.createdAt)}</p>
      <div className="border-t border-dash-line pt-4">
        {m.subject && <h3 className="mb-2 break-words text-[17px] font-semibold">{m.subject}</h3>}
        <p className="max-w-[70ch] whitespace-pre-wrap break-words text-base leading-relaxed">{m.message}</p>
      </div>
    </div>
  );
}

function Actions({ message: m, actions: { busy, run } }: { message: ContactMessage; actions: QueueActions }) {
  const confirm = useConfirmDialog();
  const mark = (status: Status, done: string) => run(() => updateContactMessageStatus(m._id, status), done);

  const remove = async () => {
    if (await confirm({ title: 'Delete this message?', description: `The message from ${m.name} will be deleted for good.` })) {
      await run(() => deleteContactMessage(m._id), 'Message deleted.');
    }
  };

  return (
    <>
      <a href={replyLink(m)} className={buttonClass('solid')}><Mail aria-hidden className="h-4 w-4" /> Reply by email</a>
      {m.status === 'new' ? (
        <button type="button" className={buttonClass()} disabled={busy} onClick={() => mark('read', 'Marked as read.')}>Mark as read</button>
      ) : (
        <button type="button" className={buttonClass()} disabled={busy} onClick={() => mark('new', 'Marked as new.')}>Mark as new</button>
      )}
      {m.status !== 'archived' && (
        <button type="button" className={buttonClass()} disabled={busy} onClick={() => mark('archived', 'Message archived.')}>Archive</button>
      )}
      <button type="button" className={buttonClass('danger', 'border-transparent sm:ml-auto')} disabled={busy} onClick={remove}>Delete</button>
    </>
  );
}

export default function MessagesPage() {
  return (
    <ReviewQueue
      config={CONFIG}
      row={(m) => (
        <>
          <span className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate font-semibold">{m.name}</span>
            <span className="flex-none text-sm text-dash-muted">{formatAge(m.createdAt)}</span>
          </span>
          {m.subject && <span className="block truncate">{m.subject}</span>}
          <span className="line-clamp-2 break-words text-dash-muted">{m.message}</span>
        </>
      )}
      details={(m) => <Message message={m} />}
      footer={(m, actions) => <Actions message={m} actions={actions} />}
    />
  );
}
