import React from 'react';

/**
 * Formats foundation / welfare association name with a balanced line break:
 * - Bengali: 'দারুল কুরআন' <br /> 'ওয়েলফেয়ার এসোসিয়েশন'
 * - English: 'Darul Quran' <br /> 'Welfare Association'
 * - Arabic: 'جمعية دار القرآن' <br /> 'الخيرية'  (full name: جمعية دار القرآن الخيرية)
 */
export function formatFoundationName(text: string): React.ReactNode {
  if (!text) return text;

  if (text.includes('\n')) {
    const lines = text.split('\n');
    return (
      <>
        {lines[0]} <br /> {lines.slice(1).join(' ')}
      </>
    );
  }

  // Bengali split: after 'দারুল কুরআন'
  if (
    text.includes('দারুল কুরআন') &&
    (text.includes('ওয়েলফেয়ার') || text.includes('ওয়েলফেয়ার') || text.includes('এসোসিয়েশন') || text.includes('এসোসিয়েশন') || text.includes('ফাউন্ডেশন'))
  ) {
    const rest = text.replace(/^.*?দারুল\s+কুরআন\s*/, '').trim();
    return (
      <>
        দারুল কুরআন <br /> {rest}
      </>
    );
  }

  // English split: after 'Darul Quran'
  if (/darul\s+quran/i.test(text) && (/welfare\s+association/i.test(text) || /foundation/i.test(text))) {
    const rest = text.replace(/^.*?darul\s+quran\s*/i, '').trim();
    return (
      <>
        Darul Quran <br /> {rest}
      </>
    );
  }

  // Arabic: the official name is 'جمعية دار القرآن الخيرية'
  if (text.includes('دار القرآن')) {
    if (text.includes('جمعية') || text.includes('الخيرية')) {
      return (
        <>
          جمعية دار القرآن <br /> الخيرية
        </>
      );
    }
    const parts = text.split('دار القرآن');
    const after = parts[1]?.trim();
    if (after) {
      return (
        <>
          دار القرآن <br /> {after}
        </>
      );
    }
  }

  // Balanced fallback: if 4 words, split 2 and 2; otherwise break before last word
  const words = text.trim().split(/\s+/);
  if (words.length <= 1) return text;
  if (words.length === 4) {
    return (
      <>
        {words.slice(0, 2).join(' ')} <br /> {words.slice(2).join(' ')}
      </>
    );
  }
  const lastWord = words[words.length - 1];
  const rest = words.slice(0, -1).join(' ');
  return (
    <>
      {rest} <br /> {lastWord}
    </>
  );
}
