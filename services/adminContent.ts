import apiClient from '../lib/apiClient';
import { loadAllPages } from '../lib/loadAllPages';
import type { PaginationInfo } from '../types/pagination';
import type { Program } from '../types/program';
import type { Blog } from './blogs/api';
import type { DonationCategory } from './donationCategories';
import type { Notice } from './notices';

/** Website content as staff manage it. Every call throws an Error with the API's message when it fails. */

type Response<T> = { data: T; pagination?: PaginationInfo };

/** A stored picture's address, or a new file to upload */
export type Picture = string | File;

type Pictures = {
  /** Sent only when it is a new file */
  thumbnail?: Picture | '';
  /** The API wants kept pictures and new files under different names */
  gallery?: { items: Picture[]; field: string; keptField: string };
};

const toFormData = (fields: Record<string, unknown>, { thumbnail, gallery }: Pictures) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    form.append(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
  }
  if (thumbnail instanceof File) form.append('thumbnail', thumbnail);
  if (gallery) {
    form.append(gallery.keptField, JSON.stringify(gallery.items.filter((item) => typeof item === 'string')));
    for (const item of gallery.items) if (item instanceof File) form.append(gallery.field, item);
  }
  return form;
};

const resource = <T, Input>(path: string, toBody: (input: Input) => unknown, readPath = path) => ({
  list: async (): Promise<T[]> => {
    const { rows } = await loadAllPages<T>(async (page, limit) => {
      const { data } = await apiClient.get<Response<T[]>>(readPath, { params: { page, limit } });
      // Only programs are paged; the others always answer with everything
      return { rows: data.data ?? [], total: data.pagination?.totalItems ?? 0 };
    });
    return rows;
  },
  get: async (id: string): Promise<T> => (await apiClient.get<Response<T>>(`${readPath}/${id}`)).data.data,
  /** Creates when `id` is undefined */
  save: async (id: string | undefined, input: Input): Promise<T> =>
    (await (id ? apiClient.put<Response<T>>(`${path}/${id}`, toBody(input)) : apiClient.post<Response<T>>(path, toBody(input)))).data.data,
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`${path}/${id}`);
  },
});

/** The API skips empty values in an update, so clearing an optional text is sent as a space, which it trims away */
const clearable = (value: string) => value.trim() || ' ';

export type ProgramFields = {
  title: string;
  subtitle: string;
  slug: string;
  description: string;
  video: string;
  thumbnail: Picture | '';
  media: Picture[];
  area: string;
  duration: string;
  beneficiary: string[];
  expenseCategory: string[];
  projectGoalsAndObjectives: string[];
  activities: string[];
};

export const programs = resource<Program, ProgramFields>(
  '/programs',
  ({ thumbnail, media, area, duration, ...fields }) =>
    toFormData(
      { ...fields, area: clearable(area), duration: clearable(duration) },
      { thumbnail, gallery: { items: media, field: 'media', keptField: 'existingMedia' } }
    ),
  '/programs/admin'
);

export type PostFields = {
  title: string;
  excerpt: string;
  date: string;
  fullContent: string;
  thumbnail: Picture | '';
  images: Picture[];
};

export const posts = resource<Blog, PostFields>(
  '/blogs',
  ({ thumbnail, images, ...fields }) => toFormData(fields, { thumbnail, gallery: { items: images, field: 'images', keptField: 'existingImages' } }),
  '/blogs/admin'
);

export type NoticeFields = { title: string; subTitle: string; date: string; category: string; fullContent: string };

export const notices = resource<Notice, NoticeFields>('/notices', (fields) => fields, '/notices/admin');

export type CategoryFields = {
  title: string;
  subtitle: string;
  slug: string;
  description: string;
  video: string;
  thumbnail: Picture | '';
  expenseCategory: string[];
  formTitle: string;
  formDescription: string;
  amount: number[];
  daily: number[];
  monthly: number[];
};

const categories = resource<DonationCategory, CategoryFields>('/donation-categories', ({ thumbnail, ...fields }) =>
  toFormData(fields, { thumbnail })
);

export const donationCategories = {
  ...categories,
  // The API reads the last part of /donation-categories/... as a slug, so an id has to be looked up in the list
  get: async (id: string): Promise<DonationCategory> => {
    const category = (await categories.list()).find((item) => item.id === id);
    if (!category) throw new Error('Donation category not found');
    return category;
  },
  save: async (id: string | undefined, input: CategoryFields): Promise<DonationCategory> => {
    const saved = await categories.save(id, input);
    // An API without the fix from Backend PR 3 keeps the old list, and the website then ignores daily and monthly amounts
    if (!input.amount.length && saved.amount?.length) {
      throw new Error('Everything was saved except the change to daily and monthly amounts. That needs the next update of the server.');
    }
    return saved;
  },
};
