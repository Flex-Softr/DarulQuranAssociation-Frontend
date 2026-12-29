/** Bengali sounds in English letters, enough to make a readable web address */
const CONSONANTS: Record<string, string> = {
  ক: 'k', খ: 'kh', গ: 'g', ঘ: 'gh', ঙ: 'ng', চ: 'ch', ছ: 'chh', জ: 'j', ঝ: 'jh', ঞ: 'n', ট: 't', ঠ: 'th', ড: 'd', ঢ: 'dh', ণ: 'n',
  ত: 't', থ: 'th', দ: 'd', ধ: 'dh', ন: 'n', প: 'p', ফ: 'f', ব: 'b', ভ: 'bh', ম: 'm', য: 'j', র: 'r', ল: 'l', শ: 'sh', ষ: 'sh',
  স: 's', হ: 'h', '\u09DC': 'r', '\u09DD': 'rh', '\u09DF': 'y', ৎ: 't',
};
const VOWEL_SIGNS: Record<string, string> = { 'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou' };
const OTHERS: Record<string, string> = {
  অ: 'o', আ: 'a', ই: 'i', ঈ: 'i', উ: 'u', ঊ: 'u', ঋ: 'ri', এ: 'e', ঐ: 'oi', ও: 'o', ঔ: 'ou', 'ং': 'ng', 'ঃ': '', 'ঁ': '',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};
const HASANTA = '্';

const romanize = (text: string) => {
  // ড়, ঢ় and য় can be one character or two; two-part vowels likewise
  const chars = Array.from(text.normalize('NFC').replace(/\u09A1\u09BC/g, '\u09DC').replace(/\u09A2\u09BC/g, '\u09DD').replace(/\u09AF\u09BC/g, '\u09DF'));
  return chars
    .map((char, i) => {
      if (!(char in CONSONANTS)) return VOWEL_SIGNS[char] ?? OTHERS[char] ?? (char === HASANTA ? '' : char);
      const next = chars[i + 1];
      // A consonant carries an "o" sound unless a vowel sign, a hasanta or the end of the word follows
      const bare = !next || next === HASANTA || next in VOWEL_SIGNS || !(next in CONSONANTS || next in OTHERS);
      return CONSONANTS[char] + (bare ? '' : 'o');
    })
    .join('');
};

/** A web address made from a title: lower-case English letters, digits and hyphens */
export const toSlug = (title: string): string =>
  romanize(title)
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');

/** Looser than what toSlug makes, because older items have addresses like winter_clothes */
export const isSlug = (value: string) => /^[\p{L}\p{M}\p{N}_-]+$/u.test(value) && value.length <= 255;
