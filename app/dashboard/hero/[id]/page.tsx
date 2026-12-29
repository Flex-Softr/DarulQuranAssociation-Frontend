'use client';

import { use } from 'react';
import Editor from '../../../../components/admin/content/Editor';
import { PictureField, Section, TextArea, TextField, usePictureUrl } from '../../../../components/admin/content/fields';
import { problems } from '../../../../components/admin/content/validate';
import { heroSlides, type HeroFields, type HeroSlide } from '../../../../services/adminContent';

const tooLong = (value: string, max: number) => (value.trim().length > max ? `Use at most ${max} characters. This has ${value.trim().length}.` : undefined);

const CONFIG = {
  path: '/dashboard/hero',
  noun: 'slide',
  backLabel: 'All slides',
  resource: heroSlides,
  empty: (): HeroFields => ({ image: '', title: '', description: '' }),
  toValues: (slide: HeroSlide): HeroFields => ({ image: slide.image, title: slide.title ?? '', description: slide.description ?? '' }),
  validate: (v: HeroFields) =>
    problems({
      image: v.image ? undefined : 'Choose a picture.',
      title: tooLong(v.title, 255),
      description: tooLong(v.description, 1000),
    }),
  viewHref: () => '/',
};

function Preview({ values: v }: { values: HeroFields }) {
  const url = usePictureUrl(v.image);
  return (
    <div className="relative flex aspect-[4/3] flex-col justify-center gap-1.5 overflow-hidden rounded-xl bg-dash-deep p-5 text-white">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-black/50" />
      <p className="relative line-clamp-3 text-xl font-bold leading-snug">{v.title || 'The website’s standard heading'}</p>
      <p className="relative line-clamp-4 text-sm">{v.description || 'The website’s standard text'}</p>
    </div>
  );
}

export default function HeroSlideEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Editor id={id} config={CONFIG} preview={(v) => <Preview values={v} />}>
      {({ values: v, errors, set }) => (
        <Section title="Slide">
          <PictureField label="Picture" value={v.image} error={errors.image} onChange={(value) => set('image', value)} hint="A wide picture works best. It is darkened a little so the words stay readable." />
          <TextField label="Heading" optional value={v.title} error={errors.title} onChange={(value) => set('title', value)} />
          <TextArea label="Text" optional rows={3} value={v.description} error={errors.description} onChange={(value) => set('description', value)} />
        </Section>
      )}
    </Editor>
  );
}
