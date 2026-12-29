'use client';

import ContentList, { type ContentRow } from '../../../components/admin/content/ContentList';
import { formatDay } from '../../../lib/dashboardFormat';
import { notices } from '../../../services/adminContent';
import type { Notice } from '../../../services/notices';

const toRow = (notice: Notice): ContentRow => ({
  id: notice.id ?? '',
  title: notice.title,
  subtitle: notice.subTitle,
  meta: [notice.category, formatDay(notice.date)].filter(Boolean).join(', '),
  viewHref: `/notice/${notice.id}`,
  keywords: `${notice.category} ${notice.fullContent}`,
});

export default function NoticesPage() {
  return (
    <ContentList
      title="Notices"
      description="Announcements on the notice board"
      noun={{ one: 'notice', many: 'notices' }}
      path="/dashboard/notices"
      load={notices.list}
      toRow={toRow}
    />
  );
}
