import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import NoticeDetail from '../../../components/notice/NoticeDetail';
import { pageMetadata } from '../../../lib/seo';
import { getNotice } from '../../../services/public';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const notice = await getNotice((await params).id);
  if (!notice) return {};
  return pageMetadata({
    title: notice.title,
    description: notice.subTitle || notice.fullContent,
    path: `/notice/${notice.id}`,
    type: 'article',
    publishedTime: notice.date,
  });
}

export default async function NoticeDetailPage({ params }: Props) {
  const notice = await getNotice((await params).id);
  if (!notice) notFound();

  return (
    <NoticeDetail
      notice={{
        id: notice.id,
        title: notice.title,
        date: notice.date,
        tag: notice.category || undefined,
        excerpt: notice.subTitle || undefined,
        fullContent: notice.fullContent,
      }}
    />
  );
}
