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

export type GalleryItem = { id: string; title: string; media: string; category: string; type: 'image' | 'video'; createdAt?: string };

export type GalleryFields = {
  type: 'image' | 'video';
  title: string;
  category: string;
  /** Several when adding, exactly one when editing */
  pictures: Picture[];
  video: string;
};

export type GalleryCategory = { id: string; title: string };

export const galleryCategories = resource<GalleryCategory, { title: string }>('/gallery-category', (input) => input, '/gallery-category/admin');

const galleryItems = resource<GalleryItem, Omit<GalleryFields, 'pictures' | 'video'> & { media?: Picture }>(
  '/gallery',
  ({ media, ...fields }) => {
    const form = toFormData(fields, {});
    if (media) form.append('media', media);
    return form;
  },
  '/gallery/admin'
);

/** Pictures already sent, so trying again after a failure halfway does not add them twice */
const sent = new WeakSet<File>();

export const gallery = {
  ...galleryItems,
  save: async (id: string | undefined, { pictures, video, ...fields }: GalleryFields): Promise<void> => {
    const category = fields.category.trim();
    const known = await galleryCategories.list();
    if (!known.some((item) => item.title === category)) await galleryCategories.save(undefined, { title: category });

    if (fields.type === 'video') await galleryItems.save(id, { ...fields, media: video });
    // The API keeps the picture of an existing item when none is sent
    else if (id) await galleryItems.save(id, { ...fields, media: pictures[0] instanceof File ? pictures[0] : undefined });
    else {
      const files = pictures.filter((picture): picture is File => picture instanceof File && !sent.has(picture));
      // Last first, because the website shows the newest first
      for (const [i, media] of files.reverse().entries()) {
        try {
          await galleryItems.save(undefined, { ...fields, media });
          sent.add(media);
        } catch (error) {
          if (!i) throw error;
          throw new Error(`${i} of ${files.length} pictures were added. Press the button again to add the rest.`);
        }
      }
    }
  },
  /** Items hold their category's name, so renaming a category has to rename it on each of them */
  renameCategory: async (category: GalleryCategory, title: string): Promise<void> => {
    await galleryCategories.save(category.id, { title });
    const items = (await galleryItems.list()).filter((item) => item.category === category.title);
    for (const item of items) await apiClient.put(`/gallery/${item.id}`, { category: title });
  },
};

export type HeroSlide = { id: string; image: string; title?: string; description?: string; order?: number; isActive?: boolean };

export type HeroFields = { image: Picture | ''; title: string; description: string };

const slides = resource<HeroSlide, HeroFields & { order?: number }>(
  '/hero-images',
  ({ image, title, description, order }) => {
    const form = toFormData({ title: clearable(title), description: clearable(description), order }, {});
    if (image instanceof File) form.append('image', image);
    return form;
  },
  '/hero-images/admin'
);

export const heroSlides = {
  ...slides,
  save: async (id: string | undefined, input: HeroFields): Promise<HeroSlide> => {
    if (id) return slides.save(id, input);
    // A new slide goes last
    const order = Math.max(-1, ...(await slides.list()).map((slide) => slide.order ?? 0)) + 1;
    return slides.save(undefined, { ...input, order });
  },
  // As JSON, because the API reads any text, "false" included, as yes
  setVisible: async (id: string, isActive: boolean): Promise<void> => {
    await apiClient.put(`/hero-images/${id}`, { isActive });
  },
  /** Saves the order the slides are given in */
  arrange: async (ordered: HeroSlide[]): Promise<void> => {
    for (const [order, slide] of ordered.entries()) {
      if (slide.order !== order) await apiClient.put(`/hero-images/${slide.id}`, { order });
    }
  },
};
