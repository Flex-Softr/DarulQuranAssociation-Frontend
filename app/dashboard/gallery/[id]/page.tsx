'use client';

import { use, useCallback } from 'react';
import Editor from '../../../../components/admin/content/Editor';
import { PictureField, PicturesField, Section, TextField, VideoField, usePictureUrl } from '../../../../components/admin/content/fields';
import { link, problems, required } from '../../../../components/admin/content/validate';
import { useLoad } from '../../../../hooks/useLoad';
import { getYouTubeId, youTubeThumbnail } from '../../../../lib/youtube';
import { gallery, galleryCategories, type GalleryFields, type GalleryItem } from '../../../../services/adminContent';

const CONFIG = {
  path: '/dashboard/gallery',
  noun: 'gallery item',
  backLabel: 'Gallery',
  resource: gallery,
  empty: (): GalleryFields => ({ type: 'image', title: '', category: '', pictures: [], video: '' }),
  toValues: (item: GalleryItem): GalleryFields => ({
    type: item.type,
    title: item.title,
    category: item.category,
    pictures: item.type === 'image' ? [item.media] : [],
    video: item.type === 'video' ? item.media : '',
  }),
  validate: (v: GalleryFields) =>
    problems({
      title: required(v.title, 'Write a title.', 255),
      category: required(v.category, 'Pick a category or type a new one.', 100),
      pictures: v.type === 'video' || v.pictures.length ? undefined : 'Choose at least one photo.',
      video: v.type === 'image' ? undefined : link(v.video),
    }),
  viewHref: () => '/gallery',
};

function Preview({ values: v }: { values: GalleryFields }) {
  const photo = usePictureUrl(v.pictures[0]);
  const video = getYouTubeId(v.video);
  const src = v.type === 'image' ? photo : video ? youTubeThumbnail(video) : '';
  return (
    <figure>
      <div className="grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-dash-ground text-dash-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : v.type === 'image' ? 'Photo' : 'Video'}
      </div>
      <figcaption className="mt-2">
        <span className="block font-semibold">{v.title || 'Title'}</span>
        <span className="text-dash-muted">{v.category || 'Category'}</span>
        {v.pictures.length > 1 && <span className="block text-dash-muted">{v.pictures.length} photos, each shown on its own with this title</span>}
      </figcaption>
    </figure>
  );
}

const KINDS = [{ value: 'image', label: 'Photos' }, { value: 'video', label: 'Video' }] as const;

export default function GalleryEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: categories = [] } = useLoad(useCallback(async () => (await galleryCategories.list()).map((category) => category.title), []));

  return (
    <Editor id={id} config={CONFIG} preview={(v) => <Preview values={v} />}>
      {({ values: v, errors, set }, item) => (
        <Section title={item ? (v.type === 'image' ? 'Photo' : 'Video') : 'Photos or video'}>
          {!item && (
            <fieldset className="flex gap-6">
              <legend className="sr-only">What to add</legend>
              {KINDS.map((kind) => (
                <label key={kind.value} className="flex min-h-11 items-center gap-2.5">
                  <input type="radio" name="type" checked={v.type === kind.value} onChange={() => set('type', kind.value)} className="h-5 w-5 accent-brand" />
                  {kind.label}
                </label>
              ))}
            </fieldset>
          )}
          {v.type === 'video' ? (
            <VideoField value={v.video} error={errors.video} onChange={(value) => set('video', value)} />
          ) : item ? (
            <PictureField label="Photo" value={v.pictures[0] ?? ''} error={errors.pictures} onChange={(value) => set('pictures', [value])} />
          ) : (
            <PicturesField label="Photos" values={v.pictures} error={errors.pictures} onChange={(value) => set('pictures', value)} hint="Up to 20 at a time. They all get the title and category below." />
          )}
          <TextField label="Title" value={v.title} error={errors.title} onChange={(value) => set('title', value)} />
          <TextField label="Category" list="gallery-categories" value={v.category} error={errors.category} onChange={(value) => set('category', value)} hint="Pick one, or type a new one." />
          <datalist id="gallery-categories">{categories.map((category) => <option key={category} value={category} />)}</datalist>
        </Section>
      )}
    </Editor>
  );
}
