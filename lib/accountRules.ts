/** Messages for account forms; the rules match the API's. */

export const nameProblem = (name: string) => {
  const length = name.trim().length;
  return length < 2 ? 'Write the full name.' : length > 100 ? 'Use at most 100 characters.' : undefined;
};

export const emailProblem = (email: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? undefined : 'Write a full email address.');

export const phoneProblem = (phone: string) => (/^\d{8,15}$/.test(phone.trim()) ? undefined : 'Use digits only, such as 01712345678.');

export const PASSWORD_HINT = 'At least 8 characters, with a capital letter, a small letter and a number.';

export const passwordProblem = (password: string) =>
  password.length >= 8 && password.length <= 128 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) ? undefined : PASSWORD_HINT;
