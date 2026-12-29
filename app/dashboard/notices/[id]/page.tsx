'use client';

import { use, useCallback } from 'react';
import Editor from '../../../../components/admin/content/Editor';
import { Section, TextArea, TextField, WebsiteCard } from '../../../../components/admin/content/fields';
import { problems, required } from '../../../../components/admin/content/validate';
import { useLoad } from '../../../../hooks/useLoad';
import { formatDay, toDateInput } from '../../../../lib/dashboardFormat';
import { notices, type NoticeFields } from '../../../../services/adminContent';
import type { Notice } from '../../../../services/notices';

const CONFIG = {
  path: '/dashboard/notices',
  noun: 'notice',
  backLabel: 'All notices',
  resource: notices,
  empty: (): NoticeFields => ({ title: '', subTitle: '', date: toDateInput(new Date()), category: '', fullContent: '' }),
  toValues: (notice: Notice): NoticeFields => ({
    title: notice.title ?? '',
    subTitle: notice.subTitle ?? '',
    date: toDateInput(notice.date),
    category: notice.category ?? '',
    fullContent: notice.fullContent ?? '',
  }),
  validate: (v: NoticeFields) =>
    problems({
      title: required(v.title, 'Give the notice a title.', 255),
      subTitle: required(v.subTitle, 'Write one line about the notice.', 255),
      date: v.date ? undefined : 'Choose a date.',
      category: required(v.category, 'Write a category, such as Event.', 100),
      fullContent: required(v.fullContent, 'Write the notice.'),
    }),
  viewHref: (notice: Notice) => `/notice/${notice.id}`,
};

export default function NoticeEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  // Suggest the categories already in use, so the same one is not spelled two ways
  const { data: categories = [] } = useLoad(
    useCallback(async () => [...new Set((await notices.list()).map((notice) => notice.category).filter(Boolean))], [])
  );

  return (
    <Editor id={id} config={CONFIG} preview={(v) => <WebsiteCard title={v.title} text={v.subTitle} meta={[v.category, formatDay(v.date)].filter(Boolean).join(', ')} />}>
      {({ values: v, errors, set }) => (
        <Section title="Notice">
          <TextField label="Title" value={v.title} error={errors.title} onChange={(value) => set('title', value)} />
          <TextField label="Subtitle" value={v.subTitle} error={errors.subTitle} onChange={(value) => set('subTitle', value)} hint="Shown under the title on the notice board." />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Category" list="notice-categories" value={v.category} error={errors.category} onChange={(value) => set('category', value)} />
            <TextField label="Date" type="date" value={v.date} error={errors.date} onChange={(value) => set('date', value)} />
          </div>
          <datalist id="notice-categories">{categories.map((category) => <option key={category} value={category} />)}</datalist>
          <TextArea label="Full text" rows={12} value={v.fullContent} error={errors.fullContent} onChange={(value) => set('fullContent', value)} hint="Line breaks appear on the website as you type them." />
        </Section>
      )}
    </Editor>
  );
}
