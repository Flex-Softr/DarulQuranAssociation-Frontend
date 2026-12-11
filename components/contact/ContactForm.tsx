'use client';

import React, { useState } from 'react';
import Button from '../../components/ui/Button';
import { useI18n } from '../../components/i18n/LanguageProvider';
import { sendContactMessage } from '../../services/contact';

export default function ContactForm(): React.ReactElement {
  const { t } = useI18n();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const update =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResult(null);
    setLoading(true);
    const res = await sendContactMessage({
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim() || undefined,
      message: form.message.trim(),
    });
    setLoading(false);
    if (res.success) {
      setForm({ name: '', email: '', subject: '', message: '' });
      setResult({ ok: true, text: t('messageSent') });
    } else {
      setResult({ ok: false, text: res.message || t('messageSendFailed') });
    }
  };

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div>
        <label className="block text-sm font-medium mb-1">{t('yourName')} {t('required')}</label>
        <input
          required
          minLength={2}
          maxLength={150}
          value={form.name}
          onChange={update('name')}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder={t('write')}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t('yourEmail')} {t('required')}</label>
        <input
          required
          type="email"
          maxLength={200}
          value={form.email}
          onChange={update('email')}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder={t('write')}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t('subject')}</label>
        <input
          maxLength={200}
          value={form.subject}
          onChange={update('subject')}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder={t('write')}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">{t('message')} {t('required')}</label>
        <textarea
          required
          minLength={5}
          maxLength={5000}
          rows={6}
          value={form.message}
          onChange={update('message')}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
          placeholder={t('write')}
        />
      </div>
      {result && (
        <p className={`text-sm ${result.ok ? 'text-emerald-700' : 'text-red-600'}`} role="status">
          {result.text}
        </p>
      )}
      <Button type="submit" disabled={loading}>
        {loading ? t('sending') : t('send')}
      </Button>
    </form>
  );
}
