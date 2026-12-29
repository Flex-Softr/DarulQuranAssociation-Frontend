"use server";

import apiClient from '@/lib/apiClient';
import { buildRequestPayload } from '@/lib/formData';
import { ensurePagination } from '@/lib/pagination';
import { PaginationInfo } from '@/types/pagination';

export interface GalleryItem {
  id?: string;
  title: string;
  media: string;
  category: string;
  type: 'image' | 'video';
  createdAt?: string;
  updatedAt?: string;
}

export type GalleryInput = {
  title: string;
  media: string | File;
  category: string;
  type: 'image' | 'video';
};

export interface GalleryResponse<T = GalleryItem | GalleryItem[]> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: PaginationInfo;
}

const unwrap = <T,>(response: unknown): GalleryResponse<T> => {
  if (
    response &&
    typeof response === 'object' &&
    'success' in response &&
    typeof (response as { success: unknown }).success === 'boolean'
  ) {
    return response as GalleryResponse<T>;
  }
  return { success: true, data: response as T };
};

type GalleryQueryParams = {
  category?: string;
  type?: 'image' | 'video';
  page?: number;
  limit?: number;
  searchTerm?: string;
};

export const getAllGalleryItems = async (
  params?: GalleryQueryParams
): Promise<GalleryResponse<GalleryItem[]>> => {
  const query: Record<string, string | number> = {};
  if (params?.category) query.category = params.category;
  if (params?.type === 'image' || params?.type === 'video') query.type = params.type;
  if (params?.page) query.page = params.page;
  if (params?.limit) query.limit = params.limit;
  if (params?.searchTerm) query.searchTerm = params.searchTerm;

  const { data } = await apiClient.get('/gallery/admin', {
    params: Object.keys(query).length ? query : undefined,
  });

  const base = unwrap<GalleryItem[]>(data);
  const dataArray = Array.isArray(base.data) ? base.data : base.data ? [base.data] : [];

  return {
    ...base,
    data: dataArray,
    pagination: ensurePagination(
      data.pagination ?? base.pagination,
      dataArray.length,
      params?.page,
      params?.limit
    ),
  };
};

export const getGalleryItemById = async (id: string): Promise<GalleryResponse<GalleryItem>> => {
  const { data } = await apiClient.get(`/gallery/${id}`);
  return unwrap<GalleryItem>(data);
};

export const createGalleryItem = async (galleryData: GalleryInput): Promise<GalleryResponse<GalleryItem>> => {
  const { body, headers } = buildRequestPayload({ ...galleryData });
  const { data } = await apiClient.post('/gallery', body, headers ? { headers } : undefined);
  return unwrap<GalleryItem>(data);
};

export const updateGalleryItem = async (
  id: string,
  galleryData: Partial<GalleryInput>
): Promise<GalleryResponse<GalleryItem>> => {
  // If media was not updated for image type (i.e., still a string URL), don't send it
  const payload: Record<string, unknown> = { ...galleryData };
  const media = payload.media as unknown;
  const type = payload.type as GalleryInput['type'] | undefined;

  const isStringMedia = typeof media === 'string';
  const isEmptyMedia = media === '' || media === undefined || media === null;
  const isImageType = type === 'image' || type === undefined; // default treat as image when not explicitly video

  // Remove media if:
  // - it's empty; or
  // - for image type, it's a string (existing URL), meaning user did not pick a new File
  if (isEmptyMedia || (isImageType && isStringMedia)) {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
    delete (payload as Record<string, unknown>).media;
  }

  const { body, headers } = buildRequestPayload(payload);
  const { data } = await apiClient.put(`/gallery/${id}`, body, headers ? { headers } : undefined);
  return unwrap<GalleryItem>(data);
};

export const deleteGalleryItem = async (id: string): Promise<GalleryResponse<null>> => {
  const { data } = await apiClient.delete(`/gallery/${id}`);
  if (data?.success !== undefined) return data;
  return { success: true, data: null, message: 'Gallery item deleted' };
};

