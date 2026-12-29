import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import Container from '../../components/layout/Container';
import NoticeCard from '../../components/notice/NoticeCard';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import SearchForm from '../../components/ui/SearchForm';
import { buildHref, matchesSearch, paginate } from '../../lib/paginate';
import { pageMetadata } from '../../lib/seo';
import { getNotices, toNotice } from '../../services/public';

const PER_PAGE = 10;

export const metadata = pageMetadata({
  title: 'নোটিশ বোর্ড',
  description: 'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশনের নোটিশ ও ঘোষণা।',
  path: '/notice',
});

type Props = { searchParams: Promise<{ page?: string; q?: string }> };

export default async function NoticePage({ searchParams }: Props) {
  const { page, q } = await searchParams;
  const notices = (await getNotices()).filter((n) => matchesSearch(q, n.title, n.subTitle, n.category, n.fullContent));
  const { items, currentPage, totalPages } = paginate(notices.map(toNotice), page, PER_PAGE);

  return (
    <>
      <TranslatablePageHero translationKey="noticeBoard" />
      <Container className="py-12 md:py-16">
        <SearchForm action="/notice" defaultValue={q} />
        {items.length === 0 ? (
          <EmptyState filtered={Boolean(q)} />
        ) : (
          <div className="space-y-6">
            {items.map((notice) => (
              <NoticeCard key={notice.id} notice={notice} />
            ))}
          </div>
        )}
        <Pagination
          className="mt-12"
          currentPage={currentPage}
          totalPages={totalPages}
          makeHref={(p) => buildHref('/notice', { q, page: p })}
        />
      </Container>
    </>
  );
}
