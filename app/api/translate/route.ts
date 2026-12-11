import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_LANGS = new Set(['auto', 'en', 'bn', 'ar']);
const MAX_TEXT_LENGTH = 5000;

/**
 * Server-side proxy to Google Translate (only fixed endpoint, fixed parameters).
 * Replaces the public CORS proxies the browser used before.
 */
export async function GET(req: NextRequest) {
  const sl = req.nextUrl.searchParams.get('sl') || 'auto';
  const tl = req.nextUrl.searchParams.get('tl') || 'en';
  const q = req.nextUrl.searchParams.get('q') || '';

  if (!ALLOWED_LANGS.has(sl) || !ALLOWED_LANGS.has(tl) || tl === 'auto') {
    return NextResponse.json({ error: 'Unsupported language' }, { status: 400 });
  }
  if (!q || q.length > MAX_TEXT_LENGTH) {
    return NextResponse.json({ error: 'Invalid text' }, { status: 400 });
  }

  const url =
    'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t' +
    `&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(q)}`;

  try {
    const upstream = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 86400 },
    });
    if (!upstream.ok) {
      return NextResponse.json({ error: 'Translation failed' }, { status: 502 });
    }
    const data = await upstream.json();
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'public, max-age=86400' },
    });
  } catch {
    return NextResponse.json({ error: 'Translation failed' }, { status: 502 });
  }
}
