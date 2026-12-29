'use client';

import { use, useState } from 'react';
import Editor, { type EditorForm } from '../../../../components/admin/content/Editor';
import SlugField, { followTitle } from '../../../../components/admin/content/SlugField';
import { AmountsField, ListField, PictureField, Section, TextArea, TextField, VideoField, WebsiteCard } from '../../../../components/admin/content/fields';
import { link, problems, required, webAddress } from '../../../../components/admin/content/validate';
import { donationCategories, type CategoryFields } from '../../../../services/adminContent';
import type { DonationCategory } from '../../../../services/donationCategories';

const CONFIG = {
  path: '/dashboard/donation-categories',
  noun: 'donation category',
  backLabel: 'All donation categories',
  resource: donationCategories,
  empty: (): CategoryFields => ({
    title: '', subtitle: '', slug: '', description: '', video: '', thumbnail: '', expenseCategory: [],
    formTitle: '', formDescription: '', amount: [], daily: [], monthly: [],
  }),
  toValues: (c: DonationCategory): CategoryFields => ({
    title: c.title ?? '',
    subtitle: c.subtitle ?? '',
    slug: c.slug ?? '',
    description: c.description ?? '',
    video: c.video ?? '',
    thumbnail: c.thumbnail ?? '',
    expenseCategory: c.expenseCategory ?? [],
    formTitle: c.formTitle ?? '',
    formDescription: c.formDescription ?? '',
    amount: c.amount ?? [],
    daily: c.daily ?? [],
    monthly: c.monthly ?? [],
  }),
  validate: (v: CategoryFields) =>
    problems({
      title: required(v.title, 'Give the category a title.', 255),
      subtitle: required(v.subtitle, 'Write one line about the category.', 255),
      slug: webAddress(v.slug),
      description: required(v.description, 'Describe what the donations are for.'),
      thumbnail: v.thumbnail ? undefined : 'Choose a cover picture.',
      video: link(v.video),
      expenseCategory: v.expenseCategory.length ? undefined : 'Add at least one expense.',
      formTitle: required(v.formTitle, 'Write a heading for the donation form.'),
      formDescription: required(v.formDescription, 'Write a short text for the donation form.'),
      amount: v.amount.length || v.daily.length || v.monthly.length ? undefined : 'Add at least one amount.',
    }),
  viewHref: (c: DonationCategory) => `/donation/${c.slug}`,
  deleteNote: 'Donations already made to it are kept.',
};

function Amounts({ form: { values: v, errors, set } }: { form: EditorForm<CategoryFields> }) {
  const [picked, setPicked] = useState(false);
  // The amounts decide; the choice only counts while there are none
  const regular = !v.amount.length && (v.daily.length > 0 || v.monthly.length > 0 || picked);

  // The website shows one kind or the other, so choosing one clears the other
  const choose = (next: boolean) => {
    setPicked(next);
    if (next) set('amount', []);
    else {
      set('daily', []);
      set('monthly', []);
    }
  };

  return (
    <Section title="Suggested amounts" description="Donors pick one of these or type their own.">
      <fieldset className="flex flex-wrap gap-x-6 gap-y-1">
        <legend className="sr-only">Kind of amounts</legend>
        {[{ value: false, label: 'One list of amounts' }, { value: true, label: 'Daily and monthly amounts' }].map((option) => (
          <label key={option.label} className="flex min-h-11 items-center gap-2.5">
            <input type="radio" name="kind" checked={regular === option.value} onChange={() => choose(option.value)} className="h-5 w-5 accent-brand" />
            {option.label}
          </label>
        ))}
      </fieldset>
      {regular ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <AmountsField label="Daily amounts" values={v.daily} error={errors.amount} onChange={(value) => set('daily', value)} />
          <AmountsField label="Monthly amounts" values={v.monthly} onChange={(value) => set('monthly', value)} />
        </div>
      ) : (
        <AmountsField label="Amounts" values={v.amount} error={errors.amount} onChange={(value) => set('amount', value)} />
      )}
    </Section>
  );
}

export default function DonationCategoryEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Editor
      id={id}
      config={CONFIG}
      preview={(v) => <WebsiteCard picture={v.thumbnail} title={v.title} text={v.subtitle} />}
    >
      {(form, category) => {
        const { values: v, errors, set } = form;
        return (
          <>
            <Section title="Basics">
              <TextField
                label="Title"
                value={v.title}
                error={errors.title}
                onChange={(title) => {
                  if (!category) set('slug', followTitle(v.title, v.slug, title));
                  set('title', title);
                }}
              />
              <TextField label="Subtitle" value={v.subtitle} error={errors.subtitle} onChange={(value) => set('subtitle', value)} />
              <TextArea label="Description" rows={8} value={v.description} error={errors.description} onChange={(value) => set('description', value)} hint="Line breaks appear on the website as you type them." />
              <SlugField
                prefix="/donation/"
                value={v.slug}
                error={errors.slug}
                onChange={(value) => set('slug', value)}
                warning={category && v.slug !== category.slug ? 'Old links to this page will stop working, and earlier donations stay under the old name.' : undefined}
              />
            </Section>
            <Section title="Picture and video">
              <PictureField label="Cover picture" value={v.thumbnail} error={errors.thumbnail} onChange={(value) => set('thumbnail', value)} />
              <VideoField value={v.video} error={errors.video} onChange={(value) => set('video', value)} />
            </Section>
            <Section title="Where the money goes">
              <ListField label="Expenses" values={v.expenseCategory} error={errors.expenseCategory} onChange={(value) => set('expenseCategory', value)} addLabel="An expense" />
            </Section>
            <Amounts form={form} />
            <Section title="Donation form" description="The words above the form on this category's page.">
              <TextField label="Heading" value={v.formTitle} error={errors.formTitle} onChange={(value) => set('formTitle', value)} />
              <TextArea label="Text" rows={3} value={v.formDescription} error={errors.formDescription} onChange={(value) => set('formDescription', value)} />
            </Section>
          </>
        );
      }}
    </Editor>
  );
}
