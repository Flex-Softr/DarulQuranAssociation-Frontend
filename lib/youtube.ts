/** Video id from any YouTube link form (watch, youtu.be, embed, shorts, live), or null */
export function getYouTubeId(url: string | undefined | null): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^(www|m|music)\./, '');
  const [first, second] = parsed.pathname.split('/').filter(Boolean);

  let id: string | null | undefined;
  if (host === 'youtu.be') id = first;
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = ['embed', 'shorts', 'live', 'v'].includes(first) ? second : parsed.searchParams.get('v');
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const youTubeThumbnail = (id: string): string => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

export const youTubeEmbedUrl = (id: string, autoplay = false): string =>
  `https://www.youtube.com/embed/${id}${autoplay ? '?autoplay=1&rel=0' : ''}`;
