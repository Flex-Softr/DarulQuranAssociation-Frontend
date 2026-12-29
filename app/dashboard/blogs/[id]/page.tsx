'use client';

import { use } from 'react';
import Editor from '../../../../components/admin/content/Editor';
import { PictureField, PicturesField, Section, TextArea, TextField, WebsiteCard } from '../../../../components/admin/content/fields';
import { problems, required } from '../../../../components/admin/content/validate';
import { formatDay, toDateInput } from '../../../../lib/dashboardFormat';
import { posts, type PostFields } from '../../../../services/adminContent';
import type { Blog } from '../../../../services/blogs/api';

const CONFIG = {
  path: '/dashboard/blogs',
  noun: 'activity',
  backLabel: 'All activities',
  resource: posts,
  empty: (): PostFields => ({ title: '', excerpt: '', date: toDateInput(new Date()), fullContent: '', thumbnail: '', images: [] }),
  toValues: (post: Blog): PostFields => ({
    title: post.title ?? '',
    excerpt: post.excerpt ?? '',
    date: toDateInput(post.date),
    fullContent: post.fullContent ?? '',
    thumbnail: post.thumbnail ?? '',
    images: post.images ?? [],
  }),
  validate: (v: PostFields) =>
    problems({
      title: required(v.title, 'Give the activity a title.', 255),
      excerpt: required(v.excerpt, 'Write a short summary.'),
      date: v.date ? undefined : 'Choose a date.',
      fullContent: required(v.fullContent, 'Write the full text.'),
      images: v.images.length ? undefined : 'Add at least one picture.',
    }),
  viewHref: (post: Blog) => `/blog/${post.id}`,
};

export default function ActivityEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Editor
      id={id}
      config={CONFIG}
      preview={(v) => <WebsiteCard picture={v.thumbnail || v.images[0] || ''} title={v.title} text={v.excerpt} meta={formatDay(v.date)} />}
    >
      {({ values: v, errors, set }) => (
        <>
          <Section title="Story">
            <TextField label="Title" value={v.title} error={errors.title} onChange={(value) => set('title', value)} />
            <TextField label="Date" type="date" className="max-w-[220px]" value={v.date} error={errors.date} onChange={(value) => set('date', value)} />
            <TextArea label="Summary" rows={3} value={v.excerpt} error={errors.excerpt} onChange={(value) => set('excerpt', value)} hint="Shown on the card in the list." />
            <TextArea label="Full text" rows={12} value={v.fullContent} error={errors.fullContent} onChange={(value) => set('fullContent', value)} />
          </Section>
          <Section title="Pictures">
            <PicturesField label="Pictures" values={v.images} error={errors.images} onChange={(value) => set('images', value)} hint="Shown on the activity's page, in this order." />
            <PictureField label="Cover picture" optional value={v.thumbnail} onChange={(value) => set('thumbnail', value)} hint="Without one, the first picture is the cover." />
          </Section>
        </>
      )}
    </Editor>
  );
}
