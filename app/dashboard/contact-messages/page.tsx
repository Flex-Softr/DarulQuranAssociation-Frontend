'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import Button from '../../../components/ui/Button';
import { useI18n } from '../../../components/i18n/LanguageProvider';
import { useConfirmDialog } from '../../../components/common/ConfirmDialogProvider';
import {
  ContactMessage,
  deleteContactMessage,
  getContactMessages,
  updateContactMessageStatus,
} from '../../../services/contact';

export default function ContactMessagesPage(): React.ReactElement {
  const { t, lang } = useI18n();
  const confirmDialog = useConfirmDialog();
  const locale = lang === 'bn' ? 'bn-BD' : lang === 'ar' ? 'ar-SA' : 'en-US';
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getContactMessages(page, 20);
      setItems(res.data || []);
      setTotalPages(res.pagination?.totalPages || 1);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void load();
  }, [load]);

  const markRead = async (id: string) => {
    try {
      await updateContactMessageStatus(id, 'read');
      setItems((list) => list.map((m) => (m._id === id ? { ...m, status: 'read' } : m)));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed');
    }
  };

  const remove = async (id: string) => {
    const confirmed = await confirmDialog({
      title: t('delete'),
      description: t('delete'),
      confirmText: t('delete'),
      cancelText: t('cancel'),
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteContactMessage(id);
      setItems((list) => list.filter((m) => m._id !== id));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Failed');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t('contactMessages')}</h1>

      {loading && <p className="text-gray-500">{t('loading')}</p>}
      {!loading && items.length === 0 && <p className="text-gray-500">{t('noMessages')}</p>}

      <div className="space-y-3">
        {items.map((m) => (
          <div
            key={m._id}
            className={`rounded-xl border bg-white p-4 ${m.status === 'new' ? 'border-emerald-300' : 'border-gray-200'}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">
                  {m.name} <span className="font-normal text-gray-500">&lt;{m.email}&gt;</span>
                </p>
                {m.subject && <p className="text-sm text-gray-700">{m.subject}</p>}
                <p className="text-xs text-gray-400">{new Date(m.createdAt).toLocaleString(locale)}</p>
              </div>
              <div className="flex gap-2">
                {m.status === 'new' && (
                  <Button size="sm" variant="outline" onClick={() => markRead(m._id)}>
                    {t('markAsRead')}
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => remove(m._id)}>
                  {t('delete')}
                </Button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-gray-800">{m.message}</p>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            {t('previous')}
          </Button>
          <span className="text-sm">
            {page} / {totalPages}
          </span>
          <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            {t('next')}
          </Button>
        </div>
      )}
    </div>
  );
}
