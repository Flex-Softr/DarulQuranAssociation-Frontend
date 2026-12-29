'use client';

import { use } from 'react';
import Editor from '../../../../components/admin/content/Editor';
import SlugField, { followTitle } from '../../../../components/admin/content/SlugField';
import { ListField, PictureField, PicturesField, Section, TextArea, TextField, VideoField, WebsiteCard } from '../../../../components/admin/content/fields';
import { link, problems, required, webAddress } from '../../../../components/admin/content/validate';
import { programs, type ProgramFields } from '../../../../services/adminContent';
import type { Program } from '../../../../types/program';

const CONFIG = {
  path: '/dashboard/programs',
  noun: 'program',
  backLabel: 'All programs',
  resource: programs,
  empty: (): ProgramFields => ({
    title: '', subtitle: '', slug: '', description: '', video: '', thumbnail: '', media: [], area: '', duration: '',
    beneficiary: [], expenseCategory: [], projectGoalsAndObjectives: [], activities: [],
  }),
  toValues: (p: Program): ProgramFields => ({
    title: p.title ?? '',
    subtitle: p.subtitle ?? '',
    slug: p.slug ?? '',
    description: p.description ?? '',
    video: p.video ?? '',
    thumbnail: p.thumbnail ?? '',
    media: p.media ?? [],
    area: p.area ?? '',
    duration: p.duration ?? '',
    beneficiary: p.beneficiary ?? [],
    expenseCategory: p.expenseCategory ?? [],
    projectGoalsAndObjectives: p.projectGoalsAndObjectives ?? [],
    activities: p.activities ?? [],
  }),
  validate: (v: ProgramFields) =>
    problems({
      title: required(v.title, 'Give the program a title.', 255),
      subtitle: required(v.subtitle, 'Write one line about the program.', 255),
      slug: webAddress(v.slug),
      description: required(v.description, 'Describe the program.'),
      thumbnail: v.thumbnail ? undefined : 'Choose a cover picture.',
      media: v.media.length ? undefined : 'Add at least one picture.',
      video: link(v.video),
    }),
  viewHref: (p: Program) => `/programs/${p.id}`,
  deleteNote: 'Its pictures are deleted too.',
};

export default function ProgramEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Editor
      id={id}
      config={CONFIG}
      preview={(v) => <WebsiteCard picture={v.thumbnail} title={v.title} text={v.subtitle} />}
    >
      {({ values: v, errors, set }, program) => (
        <>
          <Section title="Basics">
            <TextField
              label="Title"
              value={v.title}
              error={errors.title}
              onChange={(title) => {
                if (!program) set('slug', followTitle(v.title, v.slug, title));
                set('title', title);
              }}
            />
            <TextField label="Subtitle" value={v.subtitle} error={errors.subtitle} onChange={(value) => set('subtitle', value)} />
            <TextArea label="Description" rows={8} value={v.description} error={errors.description} onChange={(value) => set('description', value)} hint="Line breaks appear on the website as you type them." />
            <SlugField prefix="program " value={v.slug} error={errors.slug} onChange={(value) => set('slug', value)} warning="A short name for this program in English letters. Each program needs its own." />
          </Section>
          <Section title="Pictures and video">
            <PictureField label="Cover picture" value={v.thumbnail} error={errors.thumbnail} onChange={(value) => set('thumbnail', value)} hint="Shown on cards and lists." />
            <PicturesField label="More pictures" values={v.media} error={errors.media} onChange={(value) => set('media', value)} hint="Shown on the program's page, in this order. Up to 20." />
            <VideoField value={v.video} error={errors.video} onChange={(value) => set('video', value)} />
          </Section>
          <Section title="Project details" description="Each one is shown on the program's page only when it is filled in.">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Area" optional value={v.area} onChange={(value) => set('area', value)} />
              <TextField label="Duration" optional value={v.duration} onChange={(value) => set('duration', value)} />
            </div>
            <ListField label="Beneficiaries" optional values={v.beneficiary} onChange={(value) => set('beneficiary', value)} addLabel="Who it helps" />
            <ListField label="Where the money goes" optional values={v.expenseCategory} onChange={(value) => set('expenseCategory', value)} addLabel="An expense" />
            <ListField label="Goals" optional values={v.projectGoalsAndObjectives} onChange={(value) => set('projectGoalsAndObjectives', value)} addLabel="A goal" />
            <ListField label="Activities" optional values={v.activities} onChange={(value) => set('activities', value)} addLabel="An activity" />
          </Section>
        </>
      )}
    </Editor>
  );
}
