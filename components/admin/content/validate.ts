import { isSlug } from '../../../lib/slug';

/** Messages for the content editors. The limits match the API's. */

export const required = (value: string, message: string, max?: number) =>
  !value.trim() ? message : max && value.trim().length > max ? `Use at most ${max} characters. This has ${value.trim().length}.` : undefined;

export const webAddress = (value: string) =>
  !value ? 'Write a short address in English letters, such as winter-clothes.' : isSlug(value) ? undefined : 'Use only letters, numbers and hyphens.';

export const link = (value: string) => {
  if (!value.trim()) return 'Paste a YouTube link.';
  try {
    return /^https?:$/.test(new URL(value.trim()).protocol) ? undefined : 'The link has to start with https://';
  } catch {
    return 'This is not a full link. It has to start with https://';
  }
};

/** Drops the fields that have no message */
export const problems = <T extends object>(messages: T): Partial<T> =>
  Object.fromEntries(Object.entries(messages).filter(([, message]) => message)) as Partial<T>;
