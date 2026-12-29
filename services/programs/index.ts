import { api } from '../../config';
import { ensurePagination } from '../../lib/pagination';
import { Program, ProgramResponse } from '../../types/program';

const unwrap = <T,>(response: { success?: boolean; data?: T; message?: string; pagination?: ProgramResponse['pagination'] } & T) => {
  if ('success' in response) {
    return response as ProgramResponse<T>;
  }
  return { success: true, data: response } satisfies ProgramResponse<T>;
};

type ProgramQueryParams = {
  page?: number;
  limit?: number;
  searchTerm?: string;
};
export const getAllPrograms = async (params?: ProgramQueryParams): Promise<ProgramResponse<Program[]>> => {
  try {
    const lang = typeof window !== 'undefined'
      ? document.cookie.match(/(?:^|; )lang=([^;]*)/)?.[1]
      : undefined;
    const commonHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      ...(lang ? { 'Accept-Language': decodeURIComponent(lang) } : {}),
    };
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.searchTerm) query.set('searchTerm', params.searchTerm);

    const res = await fetch(
      `${api.baseUrl}/programs${query.toString() ? `?${query.toString()}` : ''}`,
      { headers: commonHeaders }
    );

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: [] };
      throw new Error(`Request failed with status: ${res.status}`);
    }
    const json = await res.json();
    const base = unwrap<Program[]>(json);
    const dataArray = Array.isArray(base.data) ? base.data : base.data ? [base.data] : [];
    return {
      ...base,
      data: dataArray,
      pagination: ensurePagination(
        json.pagination ?? base.pagination,
        dataArray.length,
        params?.page,
        params?.limit
      ),
    };
  } catch (e) {
    console.error('Error fetching programs:', e);
    return {
      success: true,
      data: [],
      pagination: ensurePagination(undefined, 0, params?.page, params?.limit),
    };
  }
};

export const getProgramById = async (id: string): Promise<ProgramResponse<Program>> => {
  try {
    const lang = typeof window !== 'undefined'
      ? document.cookie.match(/(?:^|; )lang=([^;]*)/)?.[1]
      : undefined;
    const commonHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      ...(lang ? { 'Accept-Language': decodeURIComponent(lang) } : {}),
    };
    const res = await fetch(`${api.baseUrl}/programs/${id}`, { headers: commonHeaders });

    if (!res.ok) {
      if (res.status === 404) return { success: true, data: undefined as unknown as Program };
      throw new Error(`Request failed with status: ${res.status}`);
    }
    const json = await res.json();
    return unwrap<Program>(json);
  } catch (e) {
    console.error('Error fetching program by id:', e);
    return { success: true, data: undefined as unknown as Program };
  }
};
