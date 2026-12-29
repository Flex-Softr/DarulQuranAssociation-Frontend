'use client';

import { useMemo } from 'react';
import DOMPurify from 'isomorphic-dompurify';
import { useTranslated, useTranslatedHtml } from '../../hooks/useTranslated';

const looksLikeHtml = (value: string): boolean => /<\/?[a-z][^>]*>/i.test(value);

function PlainText({ value }: { value: string }) {
  const { text, pending } = useTranslated({ value });
  return <div className={`whitespace-pre-line break-words ${pending ? 'animate-pulse' : ''}`}>{text.value}</div>;
}

function Html({ value }: { value: string }) {
  const clean = useMemo(() => DOMPurify.sanitize(value), [value]);
  const { html, pending } = useTranslatedHtml(clean);
  // Translated text comes back through the network, so clean it again
  const safe = useMemo(() => DOMPurify.sanitize(html), [html]);
  return <div className={`rich-text break-words ${pending ? 'animate-pulse' : ''}`} dangerouslySetInnerHTML={{ __html: safe }} />;
}

/** Long text written in the dashboard: plain text keeps its line breaks, HTML is cleaned and styled */
export default function RichText({ value, className }: { value: string; className?: string }) {
  if (!value.trim()) return null;
  return (
    <div className={`text-base leading-8 text-gray-700 md:text-lg md:leading-9 ${className ?? ''}`}>
      {looksLikeHtml(value) ? <Html value={value} /> : <PlainText value={value} />}
    </div>
  );
}
